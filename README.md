# Sandipan Paul

An interactive portfolio for web development, design, music and gaming. The site runs as static HTML, CSS and JavaScript. It uses relative URLs and includes its fonts, textures and graphics.

## Run locally

From the repository root, start a local server.

```sh
python -m http.server 8080
```

Open [localhost:8080](http://localhost:8080). Serving the files over HTTP lets the browser read the portrait texture for rendering and pointer hit testing. No build, database, API key or package installation is required. The root is ready to serve from GitHub Pages.

## What to edit

| File | Contents |
| --- | --- |
| `index.html` | About text, contact links, navigation, music and gaming details |
| `portfolio.js` | Project catalogue, filters, links, responsive scene positioning and scroll timing |
| `scene.js` | 3D portrait geometry, materials, interaction, software renderer, atmosphere and cube |
| `style.css` | Layout, dark and light themes, breakpoints and motion preferences |
| `assets/` | Portrait atlas, project illustrations, monogram, Inter Tight and its OFL license |

The portrait is a stylized waist-up interpretation of the supplied references. The geometry is generated at runtime from cross-sections of the head, neck, torso and sleeves, with relief for facial features. The front texture and the fit are specific to this viewing range. Replacing the portrait requires adjusting the profiles and eye coordinates. No source selfies are included.

The WebGL renderer and its software fallback share the profiles. Moving the pointer only changes the gaze on Home. Hovering over the silhouette or tapping it changes the brows. Scrolling turns the upper body and head by different amounts, then 1,200 triangles converge into a rotating cube. Reduced motion follows the operating system setting.

## Project sources

The December 2026 catalogue covers 32 projects from [Sandipan’s GitHub](https://github.com/snadiok4923A?tab=repositories), with 19 website projects, eight tools and five games. The profile repository, two empty projects and this portfolio are excluded. Links marked Visit or Play point to an HTML entry in a Pages-enabled project. Every item includes its repository. Cover artwork illustrates each project.

The introduction and creative sections draw on [AatmikX](https://github.com/snadiok4923A/AatmikX), [Portfo](https://github.com/snadiok4923A/Portfo), [AtmikX 2](https://github.com/snadiok4923A/AtmikX_2), [MyWeb](https://github.com/snadiok4923A/MyWeb) and the [AAX Music playlist](https://github.com/snadiok4923A/AAX-Music/blob/main/playlists.js). Social links open directly. The site has no live follower counts or platform API dependencies.

## Browser checks

- Move the mouse outside the portrait, stop, and then hover on the face. Toggle the sun or moon control and reload to check the saved outfit.
- Scroll from Home to About in both directions. Confirm that the gaze stays forward once the body turns.
- Scroll through the cube transition. Use the navigation, swipe, or press Left and Right to switch between Websites, Music and Gaming.
- Open All projects, search for ThoughtFlow, and change categories. Open Games I built to check the Games filter.
- Open Let’s talk and verify the email and social destinations. Use Escape to close an open dialog.
