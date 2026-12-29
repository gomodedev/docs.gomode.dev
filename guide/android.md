---
# Android setup
description: Build the Go Mode Android app, add your web service, and set up cloud or on-device voice models, notifications, car dialing, and smart glasses.
---

# Android setup

Go Mode loads a compatible service’s existing web frontend and adds native voice, notifications, settings, and optional smart glasses: Brilliant Labs Halo or Even Realities G2.

Go Mode follows your Android light or dark theme. Hosted apps that support the system appearance follow it as well. The app follows your phone’s language in English, French, German, and Spanish. A theme change keeps the current screen, its edits, and the loaded hosted pages.

## Build from source

The supported setup builds the Android app from [the Go Mode repository](https://github.com/gomodedev/gomode). Go Mode is a library and Android app; there is no `gomode` coding-agent CLI to install.

```bash
git clone https://github.com/gomodedev/gomode.git
cd gomode
make android-sdk
make android-push
```

`make android-sdk` checks or installs the SDK packages required by the project. `make android-push` builds the app, then installs and launches it on each connected device. Later pushes upgrade it in place. Enable USB debugging and authorize the device first; check it with `adb devices`.

For an emulator:

```bash
make android-start-emulator
make android-push
```

The application ID is `com.fghbuild.gomode`. Build targets and prerequisites are maintained in the [upstream Makefile](https://github.com/gomodedev/gomode/blob/main/Makefile).

## Add your service

1. Open **Settings**. On first use the new-service form is already open. With a saved service, use the **New service** action beside the **Services** heading.
2. Optionally enter an **Alias**, the name that tells saved services apart.
3. Enter the host’s **Server URL**, including `https://` or `http://`. Use HTTPS for deployed hosts; HTTP is supported for reachable local development services.
4. Tap the check mark to add the service.
5. Sign in through the host’s frontend when required.

Each saved service is a card with its alias, URL, readiness, and any connection error. A failed connection shows a retry action. A service you have not opened shows **Not loaded yet** and a **Load page** action that loads it without switching to it. **Needs attention** marks a hosted page that waits for you, and **Active** marks the service on screen.

The edit action turns the card into its editor. Go Mode saves changes automatically, and the check mark closes the editor. The delete action asks for confirmation. Go Mode rejects an alias or URL that another saved service already uses, ignoring alias case. A service cannot be deleted during a voice session.

The service URL must be reachable from the phone. A phone’s `localhost` means the phone, not your development machine. Use a reachable address or a private network such as Tailscale. Android emulator access to a host machine commonly uses `10.0.2.2`; for local instrumented tests, the project runner configures `adb reverse`.

On Android 17, Go Mode asks once for **Nearby devices** access after you save the first service. A service on the phone’s Wi-Fi or Ethernet network needs it, unless a VPN such as Tailscale routes that network. When Go Mode cannot reach a local address while the permission is off, the failure says so and links to the app’s settings.

With several services saved, the radio button on a service’s card in **Settings** makes it the active one. When a service fails, its card and page state one short cause, with the raw error under **Details**. **Retry** shows only where a retry can succeed.

<div class="native-gallery">
<figure><ThemedScreenshot light="/screenshots/connections-light.webp" dark="/screenshots/connections-dark.webp" alt="Native service connections screen" :width="720" :height="1600" /><figcaption>Saved service connections</figcaption></figure>
<figure><ThemedScreenshot light="/screenshots/service-editor-light.webp" dark="/screenshots/service-editor-dark.webp" alt="Native Go Mode connection editor" :width="720" :height="1600" /><figcaption>Add or edit a saved service</figcaption></figure>
</div>

## Choose how you speak

Under **Voice** in native Settings, select a setup. Go Mode locks the voice settings while a voice session connects or stays active.

- **All-in-one:** the **Model** chips list the realtime choices your gateway advertises. One model handles recognition, conversation, and speech.
- **Separate stages:** pick **Recognition**, **Language model**, and **Speech** independently. **Local** recognition and speech run on Android; the other chips are the gateway’s models. **Off** under **Speech** plays no audio: replies show only as text, in the transcript and on connected glasses.

The **Language model** chips list the gateway’s language models, then a **Local** group of on-device models:

- **Gemma 4** and **LFM3** variants run on the phone through LiteRT-LM.
- **Whistle + Needle** is an experimental pair that matches recognized speech to tool actions. It does not use a conversational language model.

An on-device language model needs Local recognition and speech. Its turns run on the device; tool calls still reach the host through MCP. Without a saved service, choose a local model; a gateway model needs a service.

On-device speech does not mean the whole conversation works offline. Recognition availability and processing depend on Android and the installed speech service.

The **Voice language** is a BCP 47 tag, `en-US` by default. It applies to recognition, speech, and replies, and filters the **Speaking voice** list to the voices of that language. Gateway speech offers **Provider default** or the gateway’s voices; Local speech offers **Local default** or Android’s voices, and a **Speaking speed**. [Voice gateway](./voice) covers how a gateway offers its choices.

Until you pick, Go Mode follows the gateway’s default setup. When the gateway withdraws a saved choice, Settings shows the default the session uses instead.

Under **Display**, **Show assistant reasoning** and **Show usage stats** add the model’s reasoning and token counts to the transcript. **Show transcript on glasses** mirrors the conversation on connected glasses. **Thinking music** plays while the assistant works; its control previews it.

<div class="native-gallery">
<figure><ThemedScreenshot light="/screenshots/voice-settings-all-in-one-light.webp" dark="/screenshots/voice-settings-all-in-one-dark.webp" alt="Native all-in-one voice setup with a realtime model" :width="720" :height="1600" /><figcaption>All-in-one</figcaption></figure>
<figure><ThemedScreenshot light="/screenshots/voice-settings-light.webp" dark="/screenshots/voice-settings-dark.webp" alt="Native separate-stages voice setup with recognition, language model, and speech chips" :width="720" :height="1600" /><figcaption>Separate stages</figcaption></figure>
</div>

### Download a local model

Select a model in the **Local** group of **Language model**, then tap **Download model**.

| Model             | Context limit |
| ----------------- | ------------- |
| Gemma 4 E2B / E4B | 10,240 tokens |
| LFM3 1.7B · 32K   | 32,768 tokens |
| LFM3 1.7B · 64K   | 65,536 tokens |

Downloads continue in the background and resume after interruptions. **Cancel download** discards partial data. Settings shows the installed size and the available storage. **Delete model** unloads the weights and removes the files. Downloaded models stay installed when you switch between them. End an active voice session before changing the model.

**Model load diagnostics** lists recent load stages, durations, and sampled memory. A load that ended the app is matched to Android’s exit record on the next launch.

## Use the voice controls

Go Mode’s native voice bar sits below the hosted page. From left to right, it holds **Settings**, **Next server** once two services are saved, the audio route, and the microphone button that starts voice. The hosted page above it belongs to your service.

<ThemedScreenshot light="/screenshots/hosted-service-light.webp" dark="/screenshots/hosted-service-dark.webp" alt="A hosted demonstration service above Go Mode's native voice bar with settings, audio route, and microphone controls" :width="720" :height="1600" image-class="native-capture" link-class="docs-screenshot-link--capture" />

During voice, the microphone button becomes the end-call button, a level meter shows what the microphone hears, and the panel shows the status and the transcript. A mode button beside the audio route cycles three states:

- **Listening:** the microphone is open.
- **Mute once:** the microphone stays closed until the current reply ends or you interrupt it.
- **Muted:** the microphone stays closed until you unmute it.

The assistant can call `mute` when you ask it to mute you; it uses **Mute once**. Speaking during a reply interrupts it. Ended conversations stay behind the **Transcript** control. **Recent tool calls** lists the tools the assistant ran.

<ThemedScreenshot light="/screenshots/voice-call-light.webp" dark="/screenshots/voice-call-dark.webp" alt="Go Mode's voice bar during a call: microphone mode, level meter, end call, listening status, and the transcript of one exchange" :width="720" :height="1600" image-class="native-capture" link-class="docs-screenshot-link--capture" />

Voice problems appear in one list below the bar: one line, or bullets for the newest three. Each problem clears when its cause clears, such as a connection that recovers. The X dismisses every listed problem. A problem that belongs to a settings control, such as an unavailable speaking voice, shows beside that control while Settings is open.

## Use several services

Every ready saved service stays signed in and monitored. Voice reaches only the service on screen: its context and its tools. Switching the visible service keeps one conversation, transport, transcript, and foreground notification, and the assistant announces a switch you make.

Voice can list the saved services and switch between them. Alerts from hidden services still reach the conversation. The **Next server** control beside Settings cycles saved services in their saved order and wraps to the first. It works with voice active, idle, or unavailable, and appears once two services are saved.

`hang_up` ends the voice session. Whistle + Needle does not offer the native voice commands.

## Dial from your car

Go Mode voice sessions are Android self-managed calls, so a car or headset hang-up ends voice. A car can also start voice:

1. Save a service, sign in, and test its voice configuration.
2. Under **Dial from your car**, allow microphone access and choose **Enable dial-to-start**.
3. Select Go Mode in Android’s call-redirection chooser.
4. Under **Car contacts**, tap **Create contacts** to import a contact for Go Mode and for each saved service.
5. Enable contact sharing for the car in Bluetooth settings.

Dialing a service contact starts voice for that service. Dialing the **Go Mode** contact starts the last selected service. Go Mode cancels the cellular call before it is placed. Other numbers dial normally, and emergency calls stay with Android. The phone must have been unlocked once since boot, and microphone permission and host sign-in must already be in place.

During a call on a locked phone, the call surface shows status, the transcript, audio routes, and hang-up; hosted pages stay behind the lock screen. **Show service on lock screen** shows the hosted service above the lock screen during calls, from a dial or the glasses. Anyone holding the phone can then use your services without unlocking.

Contact numbers come from a fictitious range and survive renames and URL changes. Recreate the contacts after you clear app data or move to another phone.

When Go Mode was already open and the phone app was not running, the phone app can cover a call that Go Mode answers. Voice goes on. Tap the call’s notification to return to Go Mode.

## Notifications

Allow notification permission when you want host alerts and background monitoring. The host publishes alerts through MCP and Go Mode handles native delivery.

Alerts are suppressed for the service visible in the foreground and during shared voice. Tapping an alert selects its saved service and opens the host destination, including from a cold start. Go Mode opens only HTTP(S) destinations on the saved service’s origin. During voice, a new alert reaches the assistant, and the host’s instructions decide whether it is announced. The [MCP and skills](./skills) page defines the alert fields, destinations, reconciliation, and expiry.

## Hosted page permissions

Hosted pages can request camera and microphone access. Go Mode asks for the Android runtime permissions that are still missing, then answers the page request. Captures stop when the page is hidden.

Hosted file inputs open the Android system document picker, which lists Screenshots, Downloads, and other document providers. Permission prompts, file pickers, and dialogs open only from the visible page. Pinch to zoom hosted content.

## Glasses

Go Mode connects one pair of glasses at a time: Brilliant Labs Halo, or Even Realities G2 without the Even app. Open **Settings**, then **Manage glasses** under **Glasses**, and tap **Scan**. Allow the Bluetooth permissions when Android asks. An Even G2 pair appears only while no other app holds it, so quit the Even app or disconnect it first. **Connect** pairs a Halo, or both arms of an Even G2 one at a time.

**Auto-connect** connects the saved glasses now and whenever Go Mode opens. Go Mode keeps the glasses connected across screens and reconnects when they return. The saved glasses show their link status and battery levels; for Even G2, the glasses and the charging case. **Forget** removes them. When you first connect glasses, allow Android’s companion permission: without it, they may not reconnect or start voice unless Go Mode is open. If the glasses screen says that it is missing, tap **Allow**. Each new connection shows a short greeting on the glasses.

<ThemedScreenshot light="/screenshots/glasses-light.webp" dark="/screenshots/glasses-dark.webp" alt="Native glasses screen listing an Even G2 pair and a Halo found by a scan" :width="720" :height="1600" image-class="native-capture" link-class="docs-screenshot-link--capture" />

The capture uses fake Bluetooth transports on the emulator. It shows the screen, not a verified physical connection.

### Use voice from the glasses

| Gesture                                           | Action                                                    |
| ------------------------------------------------- | --------------------------------------------------------- |
| Halo button press                                 | Start or end voice                                        |
| Even G2 double tap on either temple or an R1 ring | Start or end voice                                        |
| “Hey Even” to Even G2                             | Start voice; it never ends voice                          |
| Even G2 long press, on Faceclaw firmware          | Mute or unmute the microphone                             |
| Even G2 nod or shake of the head                  | Answer yes or no to content that a service shows          |
| Even G2 swipe up or down a temple or the ring     | Scroll held text a line, or send the swipe to its service |

Single taps do nothing, and stock Even G2 firmware keeps the long press for its own menu. If “Hey Even” does nothing, turn on the wake word in the Even app. On Faceclaw firmware, a double tap on blank glasses also starts and ends voice.

Voice problems show on the glasses as well as on the phone.

### Start voice while Go Mode is in the background

While a Bluetooth headset or a car is connected, “Hey Even” or a double tap on Even G2 starts voice in a call:

- **Phone locked or screen off:** the call screen opens above the lock screen, and replies play on the headset.
- **Phone unlocked and in use:** the call screen opens over the current app. This needs Android’s companion permission; without it, tap the call notification to start voice.

Without a headset, voice in the background hears the glasses, which needs a recognition model on the gateway. When voice cannot hear them, the glasses ask you to open Go Mode.

### Read the conversation on the glasses

While voice runs with **Show transcript on glasses** on, the glasses show the conversation above a status line, such as **Listening…** or **Calling tool: …**. Halo and Even G2 with Faceclaw firmware also show the time, and a service can show [counts beside it](./host#widget-beside-the-glasses-clock). Navigation instructions and other live notifications from your phone take the top row while they last, when **Show notifications on glasses** is on.

<figure class="glasses-figure">
  <img src="/screenshots/glasses-voice-widget.webp" alt="Voice screen on Even G2 glasses with the conversation above the listening status, a service’s two counts, and the clock" width="640" height="480" loading="lazy" />
  <figcaption>Rendered as Go Mode draws it on Even G2 with Faceclaw firmware.</figcaption>
</figure>

A service tool can show its own text or image on the glasses in place of the transcript until you speak again; the wearer’s nods, shakes, and swipes then go to that service. Long text pages through its lines on its own until your first swipe, then scrolls one line per swipe.

### Which microphone voice hears

Voice picks the first of these that is available:

1. A connected Bluetooth headset or car.
2. Glasses that you wear and that have a microphone.
3. The phone.

Even G2 glasses count as taken off a few seconds after you remove them, even with their temples open. During a call, the glasses icon in the voice panel’s audio picker selects them for that call.

While voice hears the glasses, replies show without sound, because the glasses’ microphone has no echo cancellation. Voice ends once the Bluetooth device has disconnected and the glasses are off or disconnected, unless you picked a phone route.

### Try glasses input

The **Input events** action of the saved glasses opens a screen that lists each gesture, nod, and shake as the glasses report it, mirrored on the glasses, without starting voice. It records a few seconds of the glasses’ microphone so you can hear whether it is intelligible. On Even G2, it shows whether the glasses are worn, the head position, and the accelerometer; Faceclaw firmware adds the ambient light and the compass heading.

### Even G2 firmware

Stock Even G2 firmware shows text on one page. Faceclaw custom firmware, revision 45 or later, lets Go Mode draw text and images across the whole 640 × 480 panel and report head shakes and long presses. The upstream [`scripts/g2_cfw.py`](https://github.com/gomodedev/gomode/blob/main/scripts/g2_cfw.py) builds and flashes it from a computer with Bluetooth LE. Flashing voids the warranty and can brick an arm. An update from the Even app restores stock firmware.

See [Troubleshooting](./troubleshooting) when the hosted page loads but native features remain unavailable.
