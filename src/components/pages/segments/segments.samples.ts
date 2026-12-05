import CodeBlock from "../../shared/code-block.ts";

/** The code sample "segments-shape", in every code language. */
export const segmentsShape = () =>
  new CodeBlock("segments-shape", "javascript", `
    import Staquia from "staquia";

    // The alphabet: zero "!", digits "a" to "z", ln = 5, lz = 20
    const system = Staquia.create("!", "a", "z", 5, 20, 0.15).expect("a valid system");

    // The first position: N is the middle digit repeated, Z is a zero
    const start = system.start(); // "mmmmm!" → N = "mmmmm", Z = "!"
  `, { rust: `
    use staquia::Staquia;

    // The alphabet: zero '!', digits 'a' to 'z', ln = 5, lz = 20
    let system = Staquia::create('!', 'a', 'z', 5, 20, 0.15)?;

    // The first position: N is the middle digit repeated, Z is a zero
    let start = system.start()?; // "mmmmm!" → N = "mmmmm", Z = "!"
  `, python: `
    from staquia import Err, Ok, Staquia

    # The alphabet: zero "!", digits "a" to "z", ln = 5, lz = 20
    system = Staquia.create("!", "a", "z", 5, 20, 0.15)

    # The first position: N is the middle digit repeated, Z is a zero
    match system.start():
        case Ok(start):
            print(start)  # "mmmmm!" → N = "mmmmm", Z = "!"
        case Err(error):
            print(error)
  `, csharp: `
    using Nona.Staquia;

    // The alphabet: zero '!', digits 'a' to 'z', ln = 5, lz = 20
    var system = Staquia.Create('!', 'a', 'z', 5, 20, 0.15);

    // The first position: N is the middle digit repeated, Z is a zero
    if (system.Start().TryGetValue(out var start, out var error))
        Console.WriteLine(start); // "mmmmm!" → N = "mmmmm", Z = "!"
    else
        Console.WriteLine(error.Message);
  `, java: `
    import nona.staquia.*;

    // The alphabet: zero '!', digits 'a' to 'z', ln = 5, lz = 20
    var system = Staquia.create('!', 'a', 'z', 5, 20, 0.15);

    // The first position: N is the middle digit repeated, Z is a zero
    var start = system.start().expect("a new system has room to start");
    System.out.println(start); // "mmmmm!" → N = "mmmmm", Z = "!"
  `, swift: `
    import Staquia
    // The alphabet: zero "!", digits "a" to "z", ln = 5, lz = 20
    let system = try Staquia(zero: "!", first: "a", last: "z", ln: 5, lz: 20, threshold: 0.15)
    // The first position: N is the middle digit repeated, Z is a zero
    let start = try system.start()
    print(start) // "mmmmm!" → N = "mmmmm", Z = "!"
  `, go: `
    import "github.com/Nona9614/staquia-go"
    // The alphabet: zero '!', digits 'a' to 'z', ln = 5, lz = 20
    system := staquia.Must(staquia.Create('!', 'a', 'z', 5, 20, 0.15, staquia.NoiseOff))
    // The first position: N is the middle digit repeated, Z is a zero
    start, err := system.Start()
    if err != nil {
    	return err
    }
    fmt.Println(start) // "mmmmm!" → N = "mmmmm", Z = "!"
  ` });

/** The code sample "segment-n-arithmetic", in every code language. */
export const segmentNArithmetic = () =>
  new CodeBlock("segment-n-arithmetic", "javascript", `
    // The unicode number of "d"
    let d = "d".charCodeAt(0);
    // Add 1 and turn it back into a string
    let e = String.fromCharCode(d + 1);
    console.log(e); // "e", the next character after "d"
    // Subtract 1 and turn it back into a string
    let c = String.fromCharCode(d - 1);
    console.log(c); // "c", the previous character before "d"
  `, { rust: `
    // The unicode number of "d", as a byte
    let d = b'd';

    // Add 1 and turn it back into a character
    let e = (d + 1) as char;
    println!("{e}"); // "e", the next character after "d"

    // Subtract 1 and turn it back into a character
    let c = (d - 1) as char;
    println!("{c}"); // "c", the previous character before "d"
  `, python: `
    # The unicode number of "d"
    d = ord("d")

    # Add 1 and turn it back into a character
    e = chr(d + 1)
    print(e)  # "e", the next character after "d"

    # Subtract 1 and turn it back into a character
    c = chr(d - 1)
    print(c)  # "c", the previous character before "d"
  `, csharp: `
    // The unicode number of "d"
    var d = 'd';
    // Add 1 and turn it back into a character
    var e = (char)(d + 1);
    Console.WriteLine(e); // "e", the next character after "d"
    // Subtract 1 and turn it back into a character
    var c = (char)(d - 1);
    Console.WriteLine(c); // "c", the previous character before "d"
  `, java: `
    // The unicode number of "d"
    char d = 'd';
    // Add 1 and turn it back into a character
    var e = (char) (d + 1);
    System.out.println(e); // "e", the next character after "d"
    // Subtract 1 and turn it back into a character
    var c = (char) (d - 1);
    System.out.println(c); // "c", the previous character before "d"
  `, swift: `
    // The unicode number of "d"
    let d = Unicode.Scalar("d").value
    // Add 1 and turn it back into a character
    let e = Unicode.Scalar(d + 1)!
    print(e) // "e", the next character after "d"
    // Subtract 1 and turn it back into a character
    let c = Unicode.Scalar(d - 1)!
    print(c) // "c", the previous character before "d"
  `, go: `
    // The unicode number of "d", a rune
    d := 'd'
    // Add 1 and turn it back into a string
    e := string(d + 1)
    fmt.Println(e) // "e", the next character after "d"
    // Subtract 1 and turn it back into a string
    c := string(d - 1)
    fmt.Println(c) // "c", the previous character before "d"
  ` });

/** The code sample "segment-n-staquia", in every code language. */
export const segmentNStaquia = () =>
  new CodeBlock("segment-n-staquia", "javascript", `
    system.next(start); // "mmmmn!"
    system.previous(start); // "mmmml!"

    // The start is the middle of N, so there is room to stack on both sides
    system.next(system.forge("!!!!a")); // "!!!!b!"
  `, { rust: `
    system.next(&start)?; // "mmmmn!"
    system.previous(&start)?; // "mmmml!"

    // The start is the middle of N, so there is room to stack on both sides
    system.next(&system.forge("!!!!a")?)?; // "!!!!b!"
  `, python: `
    system.next(start)  # "mmmmn!"
    system.previous(start)  # "mmmml!"

    # The start is the middle of N, so there is room to stack on both sides
    match system.forge("!!!!a"):
        case Ok(low):
            system.next(low)  # "!!!!b!"
        case Err(error):
            print(error)
  `, csharp: `
    system.Next(start); // "mmmmn!"
    system.Previous(start); // "mmmml!"
    // The start is the middle of N, so there is room to stack on both sides
    if (system.Forge("!!!!a").TryGetValue(out var low, out var error))
        system.Next(low); // "!!!!b!"
    else
        Console.WriteLine(error.Message);
  `, java: `
    system.next(start); // "mmmmn!"
    system.previous(start); // "mmmml!"
    // The start is the middle of N, so there is room to stack on both sides
    var low = system.forge("!!!!a");
    if (low.isOk()) system.next(low.value()); // "!!!!b!"
  `, swift: `
    try system.next(start) // "mmmmn!"
    try system.previous(start) // "mmmml!"
    // The start is the middle of N, so there is room to stack on both sides
    try system.next(system.forge("!!!!a")) // "!!!!b!"
  `, go: `
    system.Next(start) // "mmmmn!"
    system.Previous(start) // "mmmml!"
    // The start is the middle of N, so there is room to stack on both sides
    if low, err := system.Forge("!!!!a"); err == nil {
    	system.Next(low) // "!!!!b!"
    }
  ` });

export * from "./segments-z.samples.ts";
