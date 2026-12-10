import Component from "../../component.ts";
import ApiButton from "../../shared/api-button.ts";
import Link from "../../shared/link.ts";
import Note from "../../shared/note.ts";
import { lang, only } from "../../shared/lang.ts";
import SetupApp from "./setup-app.ts";
import SetupDisplayCodeBlock from "./setup-display-code-block.ts";

export default class Setup extends Component {
  render(): string {
    return `
<article id="page-setup">
  <h2>Setup</h2>
  <section class="text-block">
    <p>If you came this far in the documentation, a big thank you for taking the time to read everything 🎉❗</p>
    <p>Before choosing your own characters, keep in mind:</p>
    <ul>
      <li>
        The digits are compared by their <span class="azure">unicode</span> value, so use characters from the
        <a href="https://en.wikipedia.org/wiki/Plane_(Unicode)#Basic_Multilingual_Plane">Basic Multilingual Plane</a>
        (up to <code>U+FFFF</code>). That way JavaScript, UTF-8 and UTF-16 compare them in the same order.
      </li>
      <li>
        Avoid control characters <i>(like the <span class="azure">escape command <code>\\u001B</code></span>)</i>. If you can, use
        the unicode <a href="https://en.wikipedia.org/wiki/Private_Use_Areas">PUA</a> section.
      </li>
      <li>
        Positions read from outside with <code>forge</code> are validated, any character that is not a digit of your system fails
        with an <code class="ichor">InvalidCharacterError</code> (see ${new Link("error-handling")}).
      </li>
    </ul>
    <p>
      That validation is not a security measure. A position sent from the <b>frontend</b> is user input like any other: anyone
      can change it before it reaches your server, and no library running in the browser, Staquia included,
      <span class="ichor">can prevent</span> that. In your <b>backend</b>, <b>check that a position uses only the digits of your
      system</b> before storing it (${lang("<code>forge</code>", { csharp: "<code>Forge</code>", go: "<code>Forge</code>" })} does that check), and write it with parameterized
      queries or an ORM (${new Link("orm-recipes")} has the setup for each one), never by building the SQL string yourself, the cause
      of <a href="https://owasp.org/www-community/attacks/SQL_Injection">SQL injection</a>. For full control, keep the
      whole <span class="azure">Staquia</span> logic in the backend and let the page send only the neighbors of a drop, like in
      ${new Link("drag-and-drop")}. <b>One check costs a line of code. Skip it, and you are betting
      <span class="ichor">your data</span>, <span class="ichor">your users</span> and <span class="gold">your real money</span>.</b>
    </p>
  </section>
  <section class="text-block">
    <h3>Presets</h3>
    <p>
      Most applications don't need to choose any character: the library comes with <b>ready to use systems</b>, one call and no
      parameters. Each one still takes its lengths if your lists need more room,
      ${lang(`<code>Staquia.urlSafe({ ln: 6 })</code>, which returns a <code>Result</code> as the options may break a rule (see ${new Link("error-handling")})`, { rust: "<code>Options { ln: 6, ..Options::url_safe() }</code> with <code>create_with_options</code>, which returns a <code>Result</code> as the options may break a rule", python: "<code>Staquia.url_safe(ln=6)</code>, which raises a <code>CreateError</code> if the options break a rule", csharp: "<code>Staquia.UrlSafe(ln: 6)</code>, which throws a <code>CreateException</code> if the options break a rule", java: "<code>Preset.URL_SAFE.create(6, 20, 0.15, Noise.LOW)</code>, which throws a <code>CreateException</code> if the options break a rule", swift: "<code>Staquia(options)</code> with <code>Staquia.Options.urlSafe</code> and <code>ln = 6</code>, which throws a <code>CreateError</code> if the options break a rule", go: "<code>staquia.New(options)</code> with <code>PresetURLSafe.Options()</code> and <code>Ln = 6</code>, which returns a <code>*CreateError</code> if the options break a rule" })}.
    </p>
    <p>
      Every preset has <b>low noise</b>: one random digit at the end of every new position, so two people moving an item into the
      same place at the same time don't get the same position (see ${new Link("concurrent-edits")}). The table shows the start
      positions without it, ${lang(`<code>{ noise: "off" }</code>`, { rust: "<code>noise: Noise::Off</code>", python: `<code>noise="off"</code>`, csharp: "<code>noise: Noise.Off</code>", java: "<code>Noise.OFF</code>", swift: "<code>noise: .off</code>", go: "<code>staquia.NoiseOff</code>" })}.
    </p>
    <div class="table__container">
      <table class="table">
        <thead>
          <tr><th>Preset</th><th>Base</th><th>Start without noise</th><th>Bits per byte</th><th>Pick it when</th></tr>
        </thead>
        <tbody>
          <tr><td>${lang("<code>Staquia.ascii()</code>", { rust: "<code>Staquia::ascii()</code>", python: "<code>Staquia.ascii()</code>", csharp: "<code>Staquia.Ascii()</code>", java: "<code>Staquia.ascii()</code>", swift: "<code>Staquia.ascii</code>", go: "<code>staquia.ASCII()</code>" })}</td><td>90</td><td><code>PPPPP!</code></td><td>6.5</td><td>You want <b>plain ASCII</b>: the most compact per byte, and no <code>'</code>, <code>\\</code> or <code>\`</code> to escape in JSON, SQL or logs.</td></tr>
          <tr><td>${lang("<code>Staquia.urlSafe()</code>", { rust: "<code>Staquia::url_safe()</code>", python: "<code>Staquia.url_safe()</code>", csharp: "<code>Staquia.UrlSafe()</code>", java: "<code>Staquia.urlSafe()</code>", swift: "<code>Staquia.urlSafe</code>", go: "<code>staquia.URLSafe()</code>" })}</td><td>64</td><td><code>VVVVV-</code></td><td>6.0</td><td>Positions go in <b>URLs</b>, file names or HTML ids, without any encoding.</td></tr>
          <tr><td>${lang("<code>Staquia.base36()</code>", { rust: "<code>Staquia::base36()</code>", python: "<code>Staquia.base36()</code>", csharp: "<code>Staquia.Base36()</code>", java: "<code>Staquia.base36()</code>", swift: "<code>Staquia.base36</code>", go: "<code>staquia.Base36()</code>" })}</td><td>36</td><td><code>iiiii0</code></td><td>5.2</td><td>The column is <b>case insensitive</b> (the MySQL default) or keys must be alphanumeric.</td></tr>
          <tr><td>${lang("<code>Staquia.alphabet()</code>", { rust: "<code>Staquia::alphabet()</code>", python: "<code>Staquia.alphabet()</code>", csharp: "<code>Staquia.Alphabet()</code>", java: "<code>Staquia.alphabet()</code>", swift: "<code>Staquia.alphabet</code>", go: "<code>staquia.Alphabet()</code>" })}</td><td>27</td><td><code>mmmmm!</code></td><td>4.8</td><td>You want to <b>read</b> them in logs and docs, every example of this site uses it.</td></tr>
          <tr><td>${lang("<code>Staquia.default()</code>", { rust: "<code>Staquia::default()</code>", python: "<code>Staquia.default()</code>", csharp: "<code>Staquia.Default()</code>", java: "<code>Staquia.defaults()</code>", swift: "<code>Staquia()</code>", go: "<code>staquia.Default()</code>" })}</td><td>1027</td><td><code>ʰʰʰʰʰ!</code></td><td>5.0</td><td>The <b>shortest in characters</b>, the best general choice when the column counts characters (<code>varchar(n)</code> in PostgreSQL).</td></tr>
        </tbody>
      </table>
    </div>
    <p>
      <b>Characters or bytes?</b> A digit of the default system holds 10 bits but takes 2 bytes in UTF-8; an ASCII digit holds
      6.5 bits in 1 byte. So the default system makes the shortest strings, and <code>ascii</code> or ${lang("<code>urlSafe</code>", { rust: "<code>url_safe</code>", python: "<code>url_safe</code>", csharp: "<code>UrlSafe</code>", go: "<code>URLSafe</code>" })} the
      smallest indexes where the database or the protocol counts bytes.
    </p>
    <p>
      The characters of ${lang("<code>urlSafe</code>", { rust: "<code>url_safe</code>", python: "<code>url_safe</code>", csharp: "<code>UrlSafe</code>", go: "<code>URLSafe</code>" })} are the URL safe base64 ones, but sorted by their unicode value instead of the
      base64 order: positions are <b>sort keys</b>, not encoded data, so they keep the order a database compares them in. A range
      from <code>first</code> to <code>last</code> can't skip the unsafe characters between them, so these presets are
      <b>sets of characters</b>, and so can yours:
      ${lang('<code>Staquia.fromCharacters("0bcd…", ln, lz, fϰ)</code>', { rust: '<code>Staquia::from_characters(&amp;"0bcd…", ln, lz, threshold)</code>', python: '<code>Staquia.from_characters("0bcd…", ln, lz, threshold)</code>', csharp: '<code>Staquia.FromCharacters("0bcd…", ln, lz, threshold)</code>', java: '<code>Staquia.fromCharacters("0bcd…", ln, lz, threshold)</code>', swift: '<code>Staquia(characters: "0bcd…", ln: ln, lz: lz, threshold: threshold)</code>', go: '<code>staquia.FromCharacters("0bcd…", ln, lz, threshold, noise)</code>' })}
      takes the zero followed by every digit, sorted by their code.
    </p>
    <p>
      To choose your own values, pick a preset below and change it in the <span class="azure">Setup App</span>, or type your
      own characters. The formulas are explained in the ${new Link("maths")} chapter.
    </p>
    <p>
      The app starts with the default system and its <b>low noise</b>, like ${lang("<code>Staquia.default()</code>", { rust: "<code>Staquia::default()</code>", python: "<code>Staquia.default()</code>", csharp: "<code>Staquia.Default()</code>", java: "<code>Staquia.defaults()</code>", swift: "<code>Staquia()</code>", go: "<code>staquia.Default()</code>" })}.
      Choose <b>off</b>, <b>low</b> or <b>high</b> below to see what the ${new Link("noise")} costs and buys: the random digits
      and the collision odds of two clients moving into the same gap at once. Without noise the moves into the same gap come from
      the formula of ${new Link("maths")}; with noise they are counted by running the library on your system.
    </p>
  </section>
  ${new SetupApp()}
  <section class="text-block">
    <p>This is the ${lang("<code>JavaScript</code>", { rust: "<code>Rust</code>", python: "<code>Python</code>", csharp: "<code>C#</code>", java: "<code>Java</code>", swift: "<code>Swift</code>", go: "<code>Go</code>" })} code for your number system:</p>
  </section>
  ${new SetupDisplayCodeBlock()}
  ${only("rust", `${new Note(`
    <b>In Rust, <code>ln + lz</code> can be at most <code>32</code></b> (<code>staquia::MAX_LENGTH</code>), and
    <code>Staquia::create</code> returns a <code>CreateError</code> above it. A Rust <code>Position</code> keeps its digits in a
    fixed array of <code>32</code> instead of a heap allocated string: it is a small <code>Copy</code> value (<code>88</code>
    bytes) that never allocates, which keeps creating and comparing positions cheap.
    <br />
    <br />
    <code>32</code> is more than real lists need:
    <ul>
      <li>The default system uses <code>25</code> (<code>ln = 5</code>, <code>lz = 20</code>), so it already has room to spare.</li>
      <li>
        <span class="n">N</span> never runs out in practice: with <code>ln = 5</code> the default system stacks about
        <code>5.7 × 10<sup>14</sup></code> items in each direction.
      </li>
      <li>
        A longer <span class="z">Z</span> only allows more moves into the <b>same gap</b>: <code>176</code> with the default
        <code>25</code>, <code>242</code> with <code>32</code>. Any limit is reached at some point, and then the positions around that gap are repaired
        (or the whole list rebalanced), in a single transaction that keeps the order.
      </li>
      <li>
        Every digit is stored in your database and its index: a digit takes up to <code>3</code> bytes in UTF-8 (<code>2</code>
        with the default digits), so a position of <code>32</code> digits can take <code>96</code> bytes.
      </li>
    </ul>
    Only a very small base (a few digits) gains much from longer positions, and a bigger base is the better fix there.
    The JavaScript, Python, C#, Java, Swift and Go libraries have the same limit, so the same columns fit the positions of every language.`)}`)}
  ${only("rust", `${new Note(`
    <b>A system or a list in a <code>const</code> or a <code>static</code>.</b> For apps that keep them in a <code>const</code>,
    a <code>static</code> or a <code>thread_local!</code> and fill them in their own startup, without a <code>OnceLock</code> or a
    <code>LazyLock</code>:
    <ul>
      <li>The presets (<code>Staquia::default()</code>, <code>ascii()</code>, <code>url_safe()</code>, <code>base36()</code>,
        <code>alphabet()</code>) are <code>const fn</code> with their data written by hand: they never fail and need no <code>Result</code>.</li>
      <li><code>staquia!(options)</code> or <code>staquia!(zero, first, last, ln, lz, threshold)</code> creates any other system
        <b>while compiling</b>: a broken rule is a compile error, not a <code>Result</code>.</li>
      <li><code>LexicalList::new</code> is <code>const fn</code>, and <code>use_system(system)</code> gives an empty list another
        system in the startup, before <code>set</code> loads the stored rows.</li>
    </ul>
    For example: <code>static TASKS: Mutex&lt;LexicalList&lt;Task&gt;&gt; = Mutex::new(LexicalList::new(Staquia::ascii()));</code>
    The other libraries have no <code>const</code>, so this is Rust only.`)}`)}
  ${only("javascript", `${new Note(`
    <b><code>ln + lz</code> can be at most <code>32</code></b>, the same limit as the Rust, Python, C#, Java, Swift and Go libraries, so the same
    columns fit the positions of every language. <code>Staquia.create</code> returns a <code>CreateError</code> above it, and the
    Setup App marks the slider that breaks a rule, with the message of the error. The default system uses <code>25</code>
    (<code>ln = 5</code>, <code>lz = 20</code>), and a longer <span class="z">Z</span> only allows more moves into the
    <b>same gap</b> before a repair.`)}`)}
  ${only("python", `${new Note(`
    <b>In Python, <code>ln + lz</code> can be at most <code>32</code></b>, like in Rust, and <code>Staquia.create</code> raises a
    <code>CreateError</code> above it, so the same columns fit the positions of every language. The default system uses
    <code>25</code> (<code>ln = 5</code>, <code>lz = 20</code>), and a longer <span class="z">Z</span> only allows more moves into
    the <b>same gap</b> before a repair. The Setup App marks the slider that breaks a rule, with the message of the error.`)}`)}
  ${only("csharp", `${new Note(`
    <b>In C#, <code>ln + lz</code> can be at most <code>32</code></b> (<code>Staquia.LengthLimit</code>), like in every language, and
    <code>Staquia.Create</code> throws a <code>CreateException</code> above it, so the same columns fit the positions of every
    language. The default system uses <code>25</code> (<code>ln = 5</code>, <code>lz = 20</code>), and a longer
    <span class="z">Z</span> only allows more moves into the <b>same gap</b> before a repair. The Setup App marks the slider that
    breaks a rule, with the message of the error.`)}`)}
  ${only("java", `${new Note(`
    <b>In Java, <code>ln + lz</code> can be at most <code>32</code></b> (<code>Staquia.LENGTH_LIMIT</code>), like in every language,
    and <code>Staquia.create</code> throws a <code>CreateException</code> above it, so the same columns fit the positions of every
    language. The default system uses <code>25</code> (<code>ln = 5</code>, <code>lz = 20</code>), and a longer
    <span class="z">Z</span> only allows more moves into the <b>same gap</b> before a repair. The Setup App marks the slider that
    breaks a rule, with the message of the error.`)}`)}
  ${only("swift", `${new Note(`
    <b>In Swift, <code>ln + lz</code> can be at most <code>32</code></b> (<code>Staquia.lengthLimit</code>), like in every language,
    and the initializers throw a <code>CreateError</code> above it, so the same columns fit the positions of every language. The
    default system uses <code>25</code> (<code>ln = 5</code>, <code>lz = 20</code>), and a longer <span class="z">Z</span> only
    allows more moves into the <b>same gap</b> before a repair. The Setup App marks the slider that breaks a rule, with the message
    of the error.`)}`)}
  ${only("go", `${new Note(`
    <b>In Go, <code>ln + lz</code> can be at most <code>32</code></b> (<code>staquia.LengthLimit</code>), like in every language, and
    <code>staquia.Create</code> returns a <code>*CreateError</code> above it, so the same columns fit the positions of every
    language. The default system uses <code>25</code> (<code>ln = 5</code>, <code>lz = 20</code>), and a longer
    <span class="z">Z</span> only allows more moves into the <b>same gap</b> before a repair. The Setup App marks the slider that
    breaks a rule, with the message of the error.`)}`)}
  ${new Note(`
    Changing the configuration of a system that already has stored positions changes the meaning of their digits. To migrate
    them, read the rows sorted by their old position, clear their positions and load them into a list of the new system with
    ${lang("the <code>untrusted</code> option", { rust: "<code>set_untrusted</code>", python: "<code>untrusted=True</code>", csharp: "<code>untrusted: true</code>", java: "<code>load(rows, true)</code>", swift: "<code>setUntrusted</code>", go: "<code>SetUntrusted</code>" })}: every row gets a new position keeping the same order.`)}
  <section class="text-block">
    <h3>Thank you and Summary</h3>
    <p>
      I can't thank you enough for reading this far! For deeper information about the classes and functions, or to see the actual
      code, go to the ${new ApiButton()} documentation.
    </p>
  </section>
</article>`;
  }
}
