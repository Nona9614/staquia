// The dev server's endpoints of the theme lab, mounted at `/__lab/` (see the `lab` plugin of vite.config.ts).
//
//   GET    themes           → { selected, themes: [{ name, theme, builtin }] }
//   POST   themes           { name, theme } creates a theme and selects it → state
//   PUT    themes/{name}    { theme } saves its colors (the autosave) → { saved: name }
//   PATCH  themes/{name}    { name } renames it → state
//   DELETE themes/{name}    → state
//   PUT    selected         { name } → state
import { createTheme, deleteTheme, LabError, labState, renameTheme, selectTheme, updateTheme } from "./themes.mjs";

function send(response, status, body) {
  response.statusCode = status;
  if (body === undefined) return response.end();
  response.setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(body));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let text = "";
    request.on("data", (chunk) => (text += chunk));
    request.on("end", () => {
      try {
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new LabError(400, "The body is not JSON."));
      }
    });
  });
}

export async function labMiddleware(request, response) {
  const [route, ...rest] = (request.url ?? "").replace(/^\//, "").split("?")[0].split("/");
  const name = rest.length ? decodeURIComponent(rest.join("/")) : undefined;
  try {
    const method = request.method;
    if (route === "themes" && !name && method === "GET") return send(response, 200, labState());
    if (route === "themes" && !name && method === "POST") {
      const body = await readJson(request);
      createTheme(body.name, body.theme);
      return send(response, 200, labState());
    }
    if (route === "themes" && name && method === "PUT") {
      updateTheme(name, (await readJson(request)).theme);
      // 200 with a body, not 204: an empty answer shows as "aborted" in Chrome's network log
      return send(response, 200, { saved: name });
    }
    if (route === "themes" && name && method === "PATCH") {
      renameTheme(name, (await readJson(request)).name);
      return send(response, 200, labState());
    }
    if (route === "themes" && name && method === "DELETE") {
      deleteTheme(name);
      return send(response, 200, labState());
    }
    if (route === "selected" && method === "PUT") {
      selectTheme((await readJson(request)).name);
      return send(response, 200, labState());
    }
    send(response, 404, { error: "Unknown lab endpoint." });
  } catch (error) {
    if (error instanceof LabError) return send(response, error.status, { error: error.message });
    console.error(error);
    send(response, 500, { error: String(error) });
  }
}
