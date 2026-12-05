import CodeBlock from "../../shared/code-block.ts";

/** The code sample "noise-stack", in every code language. */
export const noiseStack = () =>
  new CodeBlock("noise-stack", "javascript", `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    const n = "mmmmn";

    // The noise: a random letter, never the zero ("!")
    const letters = "abcdefghijklmnopqrstuvwxyz";
    const noise = letters[Math.floor(Math.random() * letters.length)];

    console.log(n + noise); // like "mmmmnq"
  `, { rust: `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    let n = "mmmmn";

    // The noise: a random letter, never the zero ('!')
    let letters = "abcdefghijklmnopqrstuvwxyz";
    let index = 16; // a random number from 0 to 25, from the generator of your choice
    let noise = letters.chars().nth(index).unwrap_or('a');

    println!("{n}{noise}"); // "mmmmnq"
  `, python: `
    import random

    # N + 1, the same as without noise: "mmmmm" → "mmmmn"
    n = "mmmmn"

    # The noise: a random letter, never the zero ("!")
    noise = random.choice("abcdefghijklmnopqrstuvwxyz")

    print(n + noise)  # like "mmmmnq"
  `, csharp: `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    var n = "mmmmn";
    // The noise: a random letter, never the zero ('!')
    var letters = "abcdefghijklmnopqrstuvwxyz";
    var noise = letters[Random.Shared.Next(letters.Length)];
    Console.WriteLine(n + noise); // like "mmmmnq"
  `, java: `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    var n = "mmmmn";
    // The noise: a random letter, never the zero ('!')
    var letters = "abcdefghijklmnopqrstuvwxyz";
    var noise = letters.charAt(java.util.concurrent.ThreadLocalRandom.current().nextInt(letters.length()));
    System.out.println(n + noise); // like "mmmmnq"
  `, swift: `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    let n = "mmmmn"
    // The noise: a random letter, never the zero ("!")
    let noise = "abcdefghijklmnopqrstuvwxyz".randomElement()!
    print(n + String(noise)) // like "mmmmnq"
  `, go: `
    // N + 1, the same as without noise: "mmmmm" → "mmmmn"
    n := "mmmmn"
    // The noise: a random letter, never the zero ('!')
    letters := "abcdefghijklmnopqrstuvwxyz"
    noise := letters[rand.IntN(len(letters))] // math/rand/v2
    fmt.Println(n + string(noise)) // like "mmmmnq"
  ` });

/** The code sample "noise-between", in every code language. */
export const noiseBetween = () =>
  new CodeBlock("noise-between", "javascript", `
    import Staquia from "staquia";

    // The alphabet with low noise (the presets have it by default)
    const system = Staquia.alphabet();
    const previous = system.forge("mmmmmq");
    const next = system.forge("mmmmn!");

    const between = system.core(previous, next);
    if (between.ok) console.log(between.value.toString()); // "mmmmmv" and a random letter, like "mmmmmvn"
  `, { rust: `
    use staquia::{Noise, Options, Staquia};

    // The alphabet with low noise
    let system = Staquia::create_with_options(Options { noise: Noise::Low, ..Options::alphabet() })?;
    let previous = system.forge("mmmmmq")?;
    let next = system.forge("mmmmn!")?;

    let between = system.core(&previous, &next)?;
    println!("{between}"); // "mmmmmv" and a random letter, like "mmmmmvn"
  `, python: `
    from staquia import Ok, Staquia

    # The alphabet with low noise (the presets have it by default)
    system = Staquia.alphabet()

    match system.forge("mmmmmq"), system.forge("mmmmn!"):
        case Ok(previous), Ok(following):
            between = system.core(previous, following)
            if isinstance(between, Ok):
                print(between.value)  # "mmmmmv" and a random letter, like "mmmmmvn"
        case _:
            print("Not positions of the system")
  `, csharp: `
    using Nona.Staquia;

    // The alphabet with low noise (the presets have it by default)
    var system = Staquia.Alphabet();
    if (system.Forge("mmmmmq").TryGetValue(out var previous, out var error)
        && system.Forge("mmmmn!").TryGetValue(out var next, out error)
        && system.Core(previous, next).TryGetValue(out var between, out error))
        Console.WriteLine(between); // "mmmmmv" and a random letter, like "mmmmmvn"
    else
        Console.WriteLine(error.Message);
  `, java: `
    import nona.staquia.*;

    // The alphabet with low noise (the presets have it by default)
    var system = Staquia.alphabet();
    var previous = system.forge("mmmmmq");
    var next = system.forge("mmmmn!");
    if (previous.isOk() && next.isOk()) {
        var between = system.core(previous.value(), next.value());
        if (between.isOk()) System.out.println(between.value()); // "mmmmmv" and a random letter, like "mmmmmvn"
    } else {
        System.out.println("Not positions of the system");
    }
  `, swift: `
    import Staquia
    // The alphabet with low noise (the presets have it by default)
    let system = Staquia.alphabet
    let previous = try system.forge("mmmmmq")
    let next = try system.forge("mmmmn!")
    let between = try system.core(previous, next)
    print(between) // "mmmmmv" and a random letter, like "mmmmmvn"
  `, go: `
    import "github.com/Nona9614/staquia-go"
    // The alphabet with low noise (the presets have it by default)
    system := staquia.Alphabet()
    previous, _ := system.Forge("mmmmmq")
    next, _ := system.Forge("mmmmn!")
    between, err := system.Core(previous, next)
    if err == nil {
    	fmt.Println(between) // "mmmmmv" and a random letter, like "mmmmmvn"
    }
  ` });

/** The code sample "noise-own", in every code language. */
export const noiseOwn = () =>
  new CodeBlock("noise-own", "javascript", `
    import Staquia from "staquia";

    const system = Staquia.alphabet();
    const previous = system.forge("mmmmmq");
    const next = system.forge("mmmmn!");

    // U = "mmmmmv" (see above), and your own random letter
    const mine = system.forge("mmmmmv" + "k");

    if (previous.ok && mine.ok && next.ok) {
      console.log(previous.value.less(mine.value) && mine.value.less(next.value)); // true
    }
  `, { rust: `
    use staquia::Staquia;

    let system = Staquia::alphabet();
    let previous = system.forge("mmmmmq")?;
    let next = system.forge("mmmmn!")?;

    // U = "mmmmmv" (see above), and your own random letter
    let mine = system.forge(&format!("mmmmmv{}", 'k'))?;

    assert!(previous < mine && mine < next);
  `, python: `
    from staquia import Ok, Staquia

    system = Staquia.alphabet()

    # U = "mmmmmv" (see above), and your own random letter
    match system.forge("mmmmmq"), system.forge("mmmmmv" + "k"), system.forge("mmmmn!"):
        case Ok(previous), Ok(mine), Ok(following):
            print(previous < mine < following)  # True
        case _:
            print("Not positions of the system")
  `, csharp: `
    using Nona.Staquia;

    var system = Staquia.Alphabet();
    // U = "mmmmmv" (see above), and your own random letter
    if (system.Forge("mmmmmq").TryGetValue(out var previous, out _)
        && system.Forge("mmmmmv" + 'k').TryGetValue(out var mine, out _)
        && system.Forge("mmmmn!").TryGetValue(out var next, out _))
        Console.WriteLine(previous < mine && mine < next); // True
  `, java: `
    import nona.staquia.*;

    var system = Staquia.alphabet();
    // U = "mmmmmv" (see above), and your own random letter
    var previous = system.forge("mmmmmq").expect("a valid position");
    var mine = system.forge("mmmmmv" + 'k').expect("a valid position");
    var next = system.forge("mmmmn!").expect("a valid position");
    System.out.println(previous.isBefore(mine) && mine.isBefore(next)); // true
  `, swift: `
    import Staquia
    let system = Staquia.alphabet
    let previous = try system.forge("mmmmmq")
    let next = try system.forge("mmmmn!")
    // U = "mmmmmv" (see above), and your own random letter
    let mine = try system.forge("mmmmmv" + "k")
    print(previous < mine && mine < next) // true
  `, go: `
    import "github.com/Nona9614/staquia-go"
    system := staquia.Alphabet()
    previous, _ := system.Forge("mmmmmq")
    next, _ := system.Forge("mmmmn!")
    // U = "mmmmmv" (see above), and your own random letter
    mine, err := system.Forge("mmmmmv" + "k")
    fmt.Println(err == nil && previous.Less(mine) && mine.Less(next)) // true
  ` });

/** The code sample "noise-seed", in every code language. */
export const noiseSeed = () =>
  new CodeBlock("noise-seed", "javascript", `
    import Staquia, { noiseSeed } from "staquia";

    noiseSeed(0);
    const start = Staquia.alphabet().start();
    if (start.ok) console.log(start.value.toString()); // "mmmmmw" on every run, in every language

    noiseSeed(); // A new seed from the platform
  `, { rust: `
    use staquia::{Staquia, noise_seed};

    noise_seed(0); // Seeds the current thread
    let start = Staquia::alphabet().start()?;
    assert_eq!(start.to_string(), "mmmmmw"); // On every run, in every language
    // On WebAssembly in a browser, seed it once with crypto.getRandomValues
  `, python: `
    from staquia import Ok, Staquia, noise_seed

    noise_seed(0)  # Seeds the current thread
    start = Staquia.alphabet().start()
    if isinstance(start, Ok):
        print(start.value)  # "mmmmmw" on every run, in every language

    noise_seed()  # A new seed from the operating system
  `, csharp: `
    using Nona.Staquia;

    Staquia.NoiseSeed(0); // Seeds the current thread
    var start = Staquia.Alphabet().Start();
    if (start.TryGetValue(out var position, out _))
        Console.WriteLine(position); // "mmmmmw" on every run, in every language

    Staquia.NoiseSeed(); // A new seed from the operating system
  `, java: `
    import nona.staquia.*;

    Staquia.noiseSeed(0); // Seeds the current thread
    var start = Staquia.alphabet().start();
    if (start.isOk())
        System.out.println(start.value()); // "mmmmmw" on every run, in every language

    Staquia.noiseSeed(); // A new seed from the operating system
  `, swift: `
    import Staquia
    // Runs the closure with its own generator: tests that run in parallel stay independent
    let start = try Staquia.withNoiseSeed(0) { try Staquia.alphabet.start() }
    print(start) // "mmmmmw" on every run, in every language
    // Staquia.noiseSeed(0) seeds the shared generator instead
  `, go: `
    import "github.com/Nona9614/staquia-go"
    // A generator of its own for this system: tests that run in parallel stay independent
    system := staquia.Alphabet().WithRandomizer(staquia.NewSplitMix64(0))
    start, _ := system.Start()
    fmt.Println(start) // "mmmmmw" on every run, in every language
    // staquia.NoiseSeed(0) seeds the shared generator instead
  ` });
