import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/pyodide.mjs";

self.onmessage = async ({ data }) => {
  let output = "";
  let errors = "";
  const append = (text, isError) => {
    const remaining = Math.max(0, 16000 - output.length - errors.length);
    if (!remaining) return;
    const line = (text + "\n").slice(0, remaining);
    if (isError) errors += line; else output += line;
  };
  try {
    const python = await loadPyodide();
    if (/^\s*(?:import\s+sqlite3\b|from\s+sqlite3\s+import\b)/m.test(data.code)) await python.loadPackage("sqlite3");
    const subjects = data.tests || [{input:data.input, expected:null}];
    python.runPython(`
def _execute(source, name, args):
    namespace = {"__name__": "__main__"}
    import sys
    try:
        exec(compile(source, "<learner>", "exec"), namespace)
    finally:
        sys.stdout.flush()
        sys.stderr.flush()
    if name:
        import json
        return json.dumps(namespace[name](*json.loads(args)), allow_nan=False)
`);
    const run = python.globals.get("_execute");
    const results = [];
    const send = self.postMessage.bind(self);
    send({ready:true});
    for (const test of subjects) {
      if (test !== subjects[0]) { output = ""; errors = ""; }
      const lines = test.input ? test.input.split(/\r?\n/) : [];
      python.setStdin({stdin:() => lines.shift() ?? null, isatty:false});
      python.setStdout({batched:value=>append(value,false)});
      python.setStderr({batched:value=>append(value,true)});
      let value;
      try {
        const serialized = run(data.code, data.name || "", JSON.stringify(test.args || []));
        value = data.name ? JSON.parse(serialized) : output.trimEnd();
      } catch (error) {
        errors = (errors + String(error)).slice(0,16000);
      }
      results.push({passed:!errors && JSON.stringify(value)===JSON.stringify(test.expected),value,output,errors});
    }
    run.destroy();
    send({results});
  } catch (error) {
    self.postMessage({error:String(error).slice(0,16000)});
  }
};