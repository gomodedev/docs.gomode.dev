---
# Host integration
description: Make a Go web backend a Go Mode host. Serve the discovery manifest, offer MCP tools and voice, send alerts, and show content on smart glasses.
---

# Host integration

A Go Mode host serves a web frontend and a public discovery manifest. It owns authentication, product APIs, MCP tool semantics, and the content clients see.

## Serve discovery

Add the Go module:

```bash
go get github.com/gomodedev/gomode
```

Mount the handler on your existing HTTP server:

```go
settings := &gomode.Settings{
    Service:    "my-service",
    APIVersion: 1,
    WebShell: gomode.WebShellSettings{
        BridgeVersion: 3,
        ToolGroups:    []gomode.ToolGroup{},
        VoiceGateway:  gomode.VoiceGatewaySettings{Required: false},
    },
}
handler, err := gomode.NewHandler(settings)
if err != nil {
    return err
}
mux.Handle("GET /.well-known/gomode.json", handler)
```

Import `github.com/gomodedev/gomode` and `net/http` in your server. This minimal manifest permits discovery; it advertises no tools or voice gateway. `toolGroups` must be a JSON array, including when empty.

The discovery handler validates the settings once, serves precomputed JSON, and supports ETag revalidation. Keep the route public: it describes compatibility, not a user’s private data.

Give each Go Mode server its own hostname. On Android, servers on one host share cookies whatever their port, so signing out of one signs out the others.

## Advertise native capabilities

| Field                    | What it tells clients                                        |
| ------------------------ | ------------------------------------------------------------ |
| `service`                | Stable product identity                                      |
| `serviceVersion`         | Optional host version for diagnostics                        |
| `apiVersion`             | Discovery schema version                                     |
| `webShell.bridgeVersion` | Native/browser bridge version                                |
| `webShell.toolGroups`    | MCP endpoints and their protocol versions                    |
| `webShell.voiceGateway`  | Gateway URL, requirement, authentication, and token endpoint |

Use `apiVersion` 1 and `bridgeVersion` 3. Bridge version 3 adds document-bound [authentication](./authentication) and frontend preparation. Clients reject unsupported versions rather than silently enabling incompatible native features.

MCP endpoint and gateway references accept an absolute HTTP(S) URL or an absolute path on the service origin. They do not accept relative paths such as `api/mcp`.

## Add tools and voice

1. Implement an authenticated [MCP endpoint and resource projection](./skills).
2. Advertise the endpoint as a tool group with its actual supported protocol version.
3. Report settled login state and frontend readiness through the [authentication bridge](./authentication).
4. Mount an embedded gateway or configure a [standalone voice gateway](./voice).
5. Open the host in the Android shell and verify discovery, login, tools, and logout.

Set `annotations.readOnlyHint` on a tool that changes nothing. Gateway voice then calls it in the background: the model may keep speaking, and a call it cancels closes its MCP request. Android’s **Declare all** declares such a tool `readOnly` and `async`. Its **Discover on demand** calls the tool through `query_service_tool`, which `discover_service` names in `call_with`. Every other tool holds the reply, and so does every tool of an on-device model.

The shell uses each service’s first tool group. Do not rely on progressive skill activation or multiple-group tool selection.

## Offer voice choices

A gateway can offer several named voice choices at one URL, plus recognition and synthesis models for separate stages. The shell lists what your gateway advertises and saves the user’s selections for that gateway.

Each choice carries the `id` from the gateway configuration, a label, and the transports it serves. An audio choice that supports voice selection also lists its speaking voices. A text-only choice appears only where the client handles speech. See [voice gateway](./voice) for the configuration.

The choices come from `GET /api/voicegateway/v3/voice/choices` on the gateway. Mount the gateway with Go Mode’s handler, or run it as a service, and this endpoint needs no extra host code.

## Publish resource updates

Implement `mcp.SubscriptionRegistry` to signal resource changes. Set the required `mcp.Handler.Log`; it receives request failures and stream diagnostics. For released Streamable HTTP clients, create one `mcp.NewSessionStore` for the server lifetime and set it on `mcp.Handler.Sessions`. Its owner function returns a stable key for the authenticated principal, never a credential. Authenticate every request; a session ID grants nothing. Updates are invalidations: clients read the resource again. The [`mcp` package documentation](https://pkg.go.dev/github.com/gomodedev/gomode/mcp) covers the session lifecycle.

## Alerts

Expose `gomode://notifications` as an authoritative snapshot of the alerts that are actionable now. During voice, a new alert also reaches the assistant. The [MCP and skills](./skills) page defines the fields, destination rules, reconciliation, and expiry; routing and retention stay in your host.

## Widget beside the glasses clock

A host can show up to 4 small items beside the clock on the glasses’ voice screen, such as a count of things that wait for the user. List `gomode://widget` with the type `application/json` in `resources/list`, and serve:

```json
{ "items": [{ "icon": "data:image/png;base64,…", "text": "3" }] }
```

Each `icon` is a PNG of at most 4096 bytes and 64 pixels a side, in standard padded base64. Each `text` holds at most 8 code points on one line. Send `notifications/resources/updated` for the URI on each change, and stop listing the URI to withdraw the widget. The model never sees it.

<figure class="glasses-figure">
  <img src="/screenshots/glasses-voice-widget.webp" alt="Voice screen on Even G2 glasses with a conversation, the listening status, and two counts beside the clock" width="640" height="480" loading="lazy" />
  <figcaption>Rendered as Go Mode draws it on Even G2 with Faceclaw firmware.</figcaption>
</figure>

Glasses that draw images show it: Halo, and Even G2 with Faceclaw firmware. Items that do not fit drop from the end; Halo has room for one short item. [`gomode.WidgetResourceURI`](https://pkg.go.dev/github.com/gomodedev/gomode#WidgetResourceURI) defines the contract, and `gomode.Widget.Validate` checks the bounds.

## Show content on glasses

While glasses are connected, Android declares them on every MCP request under `_meta["io.modelcontextprotocol/clientCapabilities"].extensions`. `com.fghbuild.gomode/display` describes the display: its size in pixels, shape, color space, bits per pixel, the size of the client’s own text, and the image types it draws. Draw text in images at that `textSize` so it reads like Go Mode’s own screens. `com.fghbuild.gomode/input` lists the inputs the glasses produce, `down`, `no`, `up`, and `yes`, and the input sources the client can identify. Android declares the `head` source, without sides, for Even G2. Decode both per request with `mcp.ClientDisplay` and `mcp.ClientInput`: a request without them has no glasses, and the browser client never sends them.

A tool shows content on the glasses with content blocks whose `annotations.audience` is exactly `["user"]`. `mcp.GlassesText` and `mcp.GlassesImage` build them. The client never passes these blocks to the model, so return the model’s result in the structured content beside them. The glasses show the result’s last such block in place of the transcript until the user speaks again.

To take the wearer’s nods, shakes, and swipes on that content, implement `mcp.InputRegistry` beside your tool registry. `mcp.Handler` then advertises `com.fghbuild.gomode/input` in `server/discover`. A result that takes input carries an input target, only when the request declared input:

```go
cards := mcp.NewToolSpec("show_cards", "Show cards", "Show numbered cards on the user's glasses.",
    func(_ context.Context, req *mcp.ToolRequest[cardsInput]) mcp.ToolResult[cardsOutput] {
        res := mcp.ToolResult[cardsOutput]{
            Structured: cardsOutput{Count: 3},
            Content:    []mcp.ContentBlock{mcp.GlassesText("Card 1/3")},
        }
        if _, ok, err := mcp.ClientInput(&req.Params.Meta); ok && err == nil {
            res.Meta = mcp.MetaObject{gomode.InputExtension: gomode.InputTarget{
                Handle: signedHandle(1, 3), // Your own signed state.
                Inputs: []gomode.Input{gomode.InputDown, gomode.InputNo, gomode.InputUp, gomode.InputYes},
            }}
        }
        return res
    })
```

The client returns the handle verbatim in a `com.fghbuild.gomode/input` request, which `HandleInput(ctx, *mcp.InputParams)` answers with the next glasses blocks and, when they take input, the next target. Validate the handle, for example with an HMAC, because it comes back from the client; answer an unknown one with `mcp.ErrInvalidParams`. When the original `tools/call` carried a conversation ID in `_meta["openai/session"]`, every input request for that content carries the same ID. `InputParams.Source` and `InputParams.Side` name where the gesture came from when the glasses report it: nods and shakes report `head` without a side. Swipes on an Even G2 running Faceclaw/45 report neither, so handle swipes by direction.

The client sends one input at a time, waits at most 5 seconds for each, and stops sending input to content that failed. Content that takes no input scrolls held text on a swipe and ignores nods and shakes. The [`DisplayExtension`](https://pkg.go.dev/github.com/gomodedev/gomode#DisplayExtension) and [`InputExtension`](https://pkg.go.dev/github.com/gomodedev/gomode#InputExtension) documentation defines the full contract. The standalone gateway’s `debug_frontend` test page serves a `show_cards` tool that logs each input with its source and side at debug level.

## JSON and times

Every Go Mode JSON endpoint and SDK uses strict JSON: it refuses member names that differ in case from the contract or repeat, invalid UTF-8, and data after the value. Empty lists and maps are `[]` and `{}`, never `null`. Times in Go Mode’s own contracts, such as the voice service token’s `exp`, are a number of seconds with millisecond precision, such as `1700000000.123`. MCP and OAuth fields keep the forms their specifications define.

In MCP tool argument and result types, use `time.Time` for times, which the model reads as RFC 3339 text, and `apidto.Duration` for durations, which the schema describes as a number of seconds. `mcp.NewToolSpec` panics on an `apidto.Time` field.

## Keep your frontend

The Android shell loads your frontend in a WebView. Product routes stay in your application. Native voice and notification controls complement the hosted UI; use [browser integration](./sdk) to avoid showing duplicate browser controls inside the shell.

Use the CSS media query `prefers-color-scheme` to follow the user’s browser appearance. Go Mode’s WebView reports the Android appearance through the same query. Set the CSS `color-scheme` property to match your rendered theme so form controls and scrollbars match it.

A real adapter example is [caic’s server](https://github.com/caic-xyz/caic/tree/main/backend/internal/server). The [Go package documentation](https://pkg.go.dev/github.com/gomodedev/gomode) holds the reusable contracts.
