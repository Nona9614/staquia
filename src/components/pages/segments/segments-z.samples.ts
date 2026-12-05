// The samples of the segment Z: the average weight and core.
import CodeBlock from "../../shared/code-block.ts";

/** The code sample "segment-z-average", in every code language. */
export const segmentZAverage = () =>
  new CodeBlock("segment-z-average", "javascript", `
    let a = "a".charCodeAt(0);
    let z = "z".charCodeAt(0);
    // Sum both values, divide them by 2 and round upwards
    let average = Math.ceil((a + z) / 2);
    console.log(String.fromCharCode(average)); // "n", the middle of "a" and "z"
  `, { rust: `
    let a = b'a';
    let z = b'z';

    // Sum both values, divide them by 2 and round upwards
    let average = (a + z).div_ceil(2);
    println!("{}", average as char); // "n", the middle of "a" and "z"
  `, python: `
    a = ord("a")
    z = ord("z")

    # Sum both values, divide them by 2 and round upwards
    average = -(-(a + z) // 2)
    print(chr(average))  # "n", the middle of "a" and "z"
  `, csharp: `
    var a = 'a';
    var z = 'z';
    // Sum both values, divide them by 2 and round upwards
    var average = (a + z + 1) / 2;
    Console.WriteLine((char)average); // "n", the middle of "a" and "z"
  `, java: `
    char a = 'a';
    char z = 'z';
    // Sum both values, divide them by 2 and round upwards
    var average = (a + z + 1) / 2;
    System.out.println((char) average); // "n", the middle of "a" and "z"
  `, swift: `
    let a = Unicode.Scalar("a").value
    let z = Unicode.Scalar("z").value
    // Sum both values, divide them by 2 and round upwards
    let average = (a + z + 1) / 2
    print(Unicode.Scalar(average)!) // "n", the middle of "a" and "z"
  `, go: `
    a := 'a'
    z := 'z'
    // Sum both values, divide them by 2 and round upwards
    average := (a + z + 1) / 2
    fmt.Println(string(average)) // "n", the middle of "a" and "z"
  ` });

/** The code sample "segment-z-core", in every code language. */
export const segmentZCore = () =>
  new CodeBlock("segment-z-core", "javascript", `
    // There is room in N between "a!!!!!" and "b!!!!!"
    system.core(system.forge("a"), system.forge("b")); // "ammmn!"

    // "mmmmm!" and "mmmmn!" are adjacent, Z takes the middle
    system.core(start, system.next(start)); // "mmmmmn"
  `, { rust: `
    // There is room in N between "a!!!!!" and "b!!!!!"
    system.core(&system.forge("a")?, &system.forge("b")?)?; // "ammmn!"

    // "mmmmm!" and "mmmmn!" are adjacent, Z takes the middle
    system.core(&start, &system.next(&start)?)?; // "mmmmmn"
  `, python: `
    # There is room in N between "a!!!!!" and "b!!!!!"
    match system.forge("a"), system.forge("b"):
        case Ok(a), Ok(b):
            system.core(a, b)  # "ammmn!"
        case _:
            print("Not positions of the system")

    # "mmmmm!" and "mmmmn!" are adjacent, Z takes the middle
    match system.next(start):
        case Ok(following):
            system.core(start, following)  # "mmmmmn"
        case Err(error):
            print(error)
  `, csharp: `
    // There is room in N between "a!!!!!" and "b!!!!!"
    if (system.Forge("a").TryGetValue(out var a, out _) && system.Forge("b").TryGetValue(out var b, out _))
        system.Core(a, b); // "ammmn!"

    // "mmmmm!" and "mmmmn!" are adjacent, Z takes the middle
    if (system.Next(start).TryGetValue(out var following, out var error))
        system.Core(start, following); // "mmmmmn"
    else
        Console.WriteLine(error.Message);
  `, java: `
    // There is room in N between "a!!!!!" and "b!!!!!"
    var a = system.forge("a");
    var b = system.forge("b");
    if (a.isOk() && b.isOk()) system.core(a.value(), b.value()); // "ammmn!"

    // "mmmmm!" and "mmmmn!" are adjacent, Z takes the middle
    var following = system.next(start);
    if (following.isOk()) system.core(start, following.value()); // "mmmmmn"
  `, swift: `
    // There is room in N between "a!!!!!" and "b!!!!!"
    try system.core(system.forge("a"), system.forge("b")) // "ammmn!"
    // "mmmmm!" and "mmmmn!" are adjacent, Z takes the middle
    try system.core(start, system.next(start)) // "mmmmmn"
  `, go: `
    // There is room in N between "a!!!!!" and "b!!!!!"
    a, _ := system.Forge("a")
    b, _ := system.Forge("b")
    system.Core(a, b) // "ammmn!"
    // "mmmmm!" and "mmmmn!" are adjacent, Z takes the middle
    if following, err := system.Next(start); err == nil {
    	system.Core(start, following) // "mmmmmn"
    }
  ` });
