# Valorant Stats

A scoreboard for Valorant custom games, made for broadcasts. It shows a player's recent custom games in the style of an official end-of-match screen, ready to use in OBS.

This site is live at https://valostats.kaliux.dev

![The editor, with a list of matches on the left and a preview of the scoreboard on the right](docs/editor.webp)

## Features

- Search for a player in any region and pick one of their recent custom games
- Set the team names, and swap sides or colors
- Upload team, event and sponsor logos
- Show or hide the logos and the map picture
- Customize every color, then save presets and share them with a code
- Send the scoreboard to an output page that updates live in OBS
- See whether the output is up to date or has changes you haven't sent
- Continue where you left off: the editor reopens with the last scoreboard you sent

| Teams | Colors | Presets |
| --- | --- | --- |
| ![Team names and logo uploads](docs/teams.webp) | ![Color picker with a swatch for every color](docs/colors.webp) | ![Color presets](docs/presets.webp) |

## Using it in OBS

![The output page over a stream background, which shows through the top half of the scoreboard](docs/output.webp)

1. Log in with Discord, set up the scoreboard and press **Send to output**.
2. Press **Open output** and copy the address of the page that opens.
3. In OBS, add a **Browser** source with that address, 1920 wide and 1080 high.

From then on, **Send to output** updates OBS by itself. The page has no background, and the top half of the scoreboard is slightly see-through, so your scene shows behind it. OBS 31 or newer is needed.

Output pages are public: anyone who knows your Discord username or ID can open yours.

## Credits

Based on [val-stats](https://github.com/ranamerp/val-stats) by TeeHaychZee. Match data comes from the [HenrikDev API](https://docs.henrikdev.xyz), and game artwork from [valorant-api.com](https://valorant-api.com).

## Legal

Valorant Stats was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

Read the full [Legal Jibber Jabber policy](https://www.riotgames.com/en/legal).
