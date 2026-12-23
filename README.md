# Sandipan Paul

An interactive portfolio of websites, design, music and games. Static HTML, CSS and JavaScript. All artwork, type and animation code live in this repository.

## Get the files and open the site

On Windows with Git and Python 3 installed, open PowerShell in the folder where you want the project.

```powershell
git clone https://github.com/snadiok4923A/Super_Portfolio.git
Set-Location Super_Portfolio
py preview.py
```

If you already cloned it, run `git pull --ff-only` and then `py preview.py` in the existing project folder. To edit in VS Code, open that folder. You can also [download the ZIP](https://github.com/snadiok4923A/Super_Portfolio/archive/refs/heads/main.zip) and extract it first.

The preview opens a local address in your browser. Keep the terminal open until you are done. Press Ctrl+C to stop. On macOS or Linux use `python3 preview.py`. VS Code Live Server also works. Opening index.html directly can prevent the browser from reading pixels for animation.

There is no npm install, build step, database or API key. For hosting, serve the root index.html, style.css, three JavaScript files and assets/ together. The Python helper is for local use only.

## What to edit

| File | Contents |
| --- | --- |
| `index.html` | About text, contact links, navigation, music and gaming details |
| `portfolio.js` | Project catalogue, filters, responsive scene positioning, scroll frames and chapter timing |
| `avatar.js` | Depth reconstruction, camera calibration, pupil tracking, hair and outfit materials |
| `scene.js` | Canvas rendering, shoulder fracture, flying shards and rotating cube |
| `style.css` | Layout, dark and light themes, breakpoints and motion preferences |
| `assets/` | Portrait views, project art, monogram, Inter Tight and its OFL license |

## How the animation works

The waist-up character uses two detailed portrait textures fitted to a 3D surface made of horizontal rings. A software renderer projects and depth-tests the rings onto Canvas. As the character rotates, the renderer uses the surface normals to shift highlights across skin, hair and leather. The head turns from facing the camera to a right profile, while the torso starts at an angle. This is a view-specific portrait for a quarter turn. It has no full-body rig or back view. Replacing the textures also requires recalibrating the cross-sections and eye coordinates. No source selfies are included.

The 300 scroll positions are inspired by [CANVAS-CODE](https://github.com/aadilkhan08/CANVAS-CODE). Frames are drawn locally as you scroll. The page eases toward the current scroll position for about 150 ms. The home pose tracks pointer movement with the pupils, then returns to centre. Hover and touch preserve the normal expression. In profile only the hair moves at rest.

The shoulder, hair and opposite sleeve dissolve using a shared map of fragment release times. Each small triangle follows a repeatable path to a face of the cube. Scroll backwards to reverse the sequence. With reduced motion enabled, the page switches directly between resting poses.

## Project sources

The December 2026 catalogue covers 32 projects from [Sandipan’s GitHub](https://github.com/snadiok4923A?tab=repositories), with 19 website projects, eight tools and five games. The profile repository, two empty projects and this portfolio are excluded. Links marked Visit or Play point to an HTML entry in a Pages-enabled project. Every item includes its repository. Cover artwork illustrates each project.

The introduction and creative sections draw on [AatmikX](https://github.com/snadiok4923A/AatmikX), [Portfo](https://github.com/snadiok4923A/Portfo), [AtmikX 2](https://github.com/snadiok4923A/AtmikX_2), [MyWeb](https://github.com/snadiok4923A/MyWeb) and the [AAX Music playlist](https://github.com/snadiok4923A/AAX-Music/blob/main/playlists.js). Social links open directly. The site has no live follower counts or platform API dependencies.

## Browser checks

- Move the pointer over the face, then stop. The eyes should recenter without changing the expression. Toggle the theme and reload to check the saved outfit.
- Scroll from Home to About, pause halfway, then reverse. At About the face should point fully right.
- Scroll slowly past About and check that the shoulder breaks apart first. Follow the fragments into the rotating cube.
- Use navigation, swipes or arrow keys to move between Websites, Music and Gaming.
- Open All projects, search for ThoughtFlow and change categories. Open Games I built to check the Games filter.
- Open Let’s talk and verify the email and social destinations. Use Escape to close an open dialog.
