# Valorant Stats

A broadcast scoreboard for Valorant custom games. Search for a player, pick one of their recent games, and show it in OBS or vMix in the style of an official end-of-match screen.

This site is live at https://valostats.kaliux.dev

![The editor, with a list of matches on the left and a preview of the scoreboard on the right](docs/editor.webp)

## Features

- Search for a player in any region and pick one of their recent custom games
- Set the team names, and swap sides or colors
- Upload team, event and sponsor logos
- Show or hide the logos and the map picture
- Customize every color, then save presets and share them with a code
- Send the scoreboard to an output page that updates live in OBS or vMix
- See when you have changes that aren't on the output page yet
- Reopen the editor with the last scoreboard you sent and the last player you searched for

| Teams                                           | Colors                                                          | Presets                             |
| ----------------------------------------------- | --------------------------------------------------------------- | ----------------------------------- |
| ![Team names and logo uploads](docs/teams.webp) | ![Color picker with a swatch for every color](docs/colors.webp) | ![Color presets](docs/presets.webp) |

## Using it in OBS or vMix

![The output page over a stream background, which shows through the top half of the scoreboard](docs/output.webp)

1. Log in with Discord, set up the scoreboard and press **Send to Output**.
2. Press **Open Output** and copy the address of the page that opens.
3. Add that address as a **Browser** source in OBS or a **Web Browser** input in vMix, and set the size to 1920x1080.

After that, pressing **Send to Output** updates the scoreboard in OBS or vMix. You need OBS 31 or newer.

The address contains your account ID, so it stays the same if you change your Discord username. Older addresses use your username. They still work, but if you change your username, they stop working the next time you log in, so replace them if you have any.

Output pages are public, so anyone with the link can open yours.

## Credits

Based on [val-stats](https://github.com/ranamerp/val-stats) by TeeHaychZee. Match data comes from the [HenrikDev API](https://docs.henrikdev.xyz), and game artwork from [valorant-api.com](https://valorant-api.com).

## Legal

Valorant Stats was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

Read the full [Legal Jibber Jabber policy](https://www.riotgames.com/en/legal).
