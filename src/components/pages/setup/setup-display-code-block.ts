import Component, { escape } from "../../component.ts";
import CodeBlock from "../../shared/code-block.ts";
import { setupDefaults, type SetupValues } from "../../../data/setup.ts";
import { bindings } from "../../../services/setup.service.ts";
import { SetupApp } from "../../../contract.ts";

/**
 * The code generated from the Setup App values.
 *
 * @remarks Every value lives in a `SetupApp.bind` element (see `contract.ts`) so the script can update it.
 */
export default class SetupDisplayCodeBlock extends Component {
  readonly values: Readonly<SetupValues>;

  /** @param values - The values the code renders with, the defaults by default. */
  constructor(values: Readonly<SetupValues> = setupDefaults) {
    super();
    this.values = values;
  }

  render(): string {
    const values = bindings(this.values);
    const bound = (key: string, kind = "") => `<span${kind ? ` class="${kind}"` : ""} ${SetupApp.bind.attr(key)}>${escape(values[key]!)}</span>`;
    // Placeholders like __ln__ are highlighted as identifiers (or inside strings), then replaced by bound values.
    // Rust chars ('__rust_zero__') are not char literals for the highlighter, so they are colored as strings here.
    const bind = (html: string) =>
      html
        .replace(/'<span class="variable">__(rust_\w+)__<\/span>'/g, (_, key: string) => `<span class="string">'${bound(key)}'</span>`)
        .replace(/<span class="(?:variable|constant)">__([\wϰ-]+)__<\/span>/gu, (_, key: string) => bound(key, "number"))
        .replace(/__([\wϰ-]+)__/gu, (_, key: string) => bound(key));
    const resilience = `
      // System resilience:
      // lmax = __lmax__ (overflow above this length)
      // lϰ = __lϰ__ (threshold at this length)
      // hmax = __hmax__ (halvings per digit)
      // __gap__ moves fit into the same gap
      // noise = __noise__: __random__ (lr = __lr__), lu = __lu__ digits of Z for the exact part
      // Two clients moving into the same gap at once: __odds__`;
    // The same comments for Python
    const pythonResilience = resilience.replace(/\/\//g, "#");
    const presetCode = new CodeBlock(
      "setup-display-preset",
      "javascript",
      `
      import Staquia from "staquia";
      ${resilience}
      const system = Staquia.__js_preset__({ ln: __ln__, lz: __lz__, fϰ: __fϰ__, noise: "__noise__" }).expect("a valid system");
      `,
      {
        transform: bind,
        rust: `
      use staquia::{Noise, Options, Staquia};
      ${resilience}
      let system = Staquia::create_with_options(Options {
          ln: __ln__,
          lz: __lz__,
          threshold: __rust_threshold__,
          noise: Noise::__rust_noise__,
          ..Options::__rust_preset__()
      })?;
      `,
        python: `
      from staquia import Staquia
      ${pythonResilience}
      system = Staquia.__python_preset__(ln=__ln__, lz=__lz__, threshold=__python_threshold__, noise="__python_noise__")
      `,
        csharp: `
      using Nona.Staquia;
      ${resilience}
      var system = Staquia.__csharp_preset__(ln: __ln__, lz: __lz__, threshold: __csharp_threshold__, noise: Noise.__csharp_noise__);
      `,
        java: `
      import nona.staquia.*;
      ${resilience}
      var system = Preset.__java_preset__.create(__ln__, __lz__, __java_threshold__, Noise.__java_noise__);
      `,
        swift: `
      import Staquia
      ${resilience}
      var options = Staquia.Options.__swift_preset__
      options.ln = __ln__
      options.lz = __lz__
      options.threshold = __swift_threshold__
      options.noise = .__swift_noise__
      let system = try Staquia(options)
      `,
        go: `
      import "github.com/Nona9614/staquia-go"
      ${resilience}
      options := staquia.Preset__go_preset__.Options()
      options.Ln = __ln__
      options.Lz = __lz__
      options.Threshold = __go_threshold__
      options.Noise = staquia.Noise__go_noise__
      system, err := staquia.New(options)
      `,
      },
    );
    // A preset shows its method, a custom range `Staquia.create` with every character
    const preset = this.values.preset !== "";
    return `
    <div ${SetupApp.mode.attr("preset")}${preset ? "" : " hidden"}>${presetCode}</div>
    <div ${SetupApp.mode.attr("range")}${preset ? " hidden" : ""}>${new CodeBlock(
      "setup-display",
      "javascript",
      `
      import Staquia from "staquia";
      ${resilience}
      const system = Staquia.create(
        "__zero__", // zero
        "__first__", // first
        "__last__", // last
        __ln__, // ln
        __lz__, // lz
        __fϰ__, // fϰ
        { noise: "__noise__" },
      ).expect("a valid system");
      `,
      {
        transform: bind,
        rust: `
      use staquia::{Noise, Options, Staquia};
      ${resilience}
      let system = Staquia::create_with_options(Options {
          zero: '__rust_zero__',
          first: '__rust_first__',
          last: '__rust_last__',
          ln: __ln__,
          lz: __lz__,
          threshold: __rust_threshold__,
          noise: Noise::__rust_noise__,
          ..Options::default()
      })?;
      `,
        python: `
      from staquia import Staquia
      ${pythonResilience}
      system = Staquia.create(
          "__python_zero__",  # zero
          "__python_first__",  # first
          "__python_last__",  # last
          __ln__,  # ln
          __lz__,  # lz
          __python_threshold__,  # threshold
          noise="__python_noise__",
      )
      `,
        csharp: `
      using Nona.Staquia;
      ${resilience}
      var system = Staquia.Create(
          '__csharp_zero__', // zero
          '__csharp_first__', // first
          '__csharp_last__', // last
          __ln__, // ln
          __lz__, // lz
          __csharp_threshold__, // threshold
          Noise.__csharp_noise__);
      `,
        java: `
      import nona.staquia.*;
      ${resilience}
      var system = Staquia.create(
          '__java_zero__', // zero
          '__java_first__', // first
          '__java_last__', // last
          __ln__, // ln
          __lz__, // lz
          __java_threshold__, // threshold
          Noise.__java_noise__);
      `,
        swift: `
      import Staquia
      ${resilience}
      let system = try Staquia(
          zero: "__swift_zero__",
          first: "__swift_first__",
          last: "__swift_last__",
          ln: __ln__,
          lz: __lz__,
          threshold: __swift_threshold__,
          noise: .__swift_noise__)
      `,
        go: `
      import "github.com/Nona9614/staquia-go"
      ${resilience}
      system, err := staquia.Create(
      	'__go_zero__', // zero
      	'__go_first__', // first
      	'__go_last__', // last
      	__ln__, // ln
      	__lz__, // lz
      	__go_threshold__, // threshold
      	staquia.Noise__go_noise__)
      `,
      },
    )}</div>`;
  }
}
