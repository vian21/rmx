# Frontend

- React: https://react.dev/
- NVL(@neo4j-nvl/react): https://neo4j.com/docs/nvl/current/react-wrappers/
- TailwindCSS

## Design

- The front will primarily be used to display the state of our project, track requirements and task
- It will call the backend at `process.env.API`

### Color palette

- Palette: https://coolors.co/e5d9f2-f5efff-cdc1ff-a594f9-7371fc

- Ordered by importance and contrast
- These are also declared in tailwind for easy access

```css
--pale-purple: hsla(269, 49%, 90%, 1);
--magnolia: hsla(263, 100%, 97%, 1);
--periwinkle: hsla(252, 100%, 88%, 1);
--tropical-indigo: hsla(250, 89%, 78%, 1);
--medium-slate-blue: hsla(241, 96%, 72%, 1);
```

## Routes

- `/projects`
    - calls `process.env.API/projects` to fetch projects
    - main page with all projects listed in cards
    - has navbar on top
    - Card with plus button to create a new project
        - brings up a modal form to fill in project details

- `/projects/:id/requirements`: view all requirements in tabular form
    - id, title, description, ...

- `/projects/:id/visualize`
    - Graph whole project using NVL
        - button controls to fit screen
        - navigable using mouse
        - slider on top to select graph depth

- `/projects/:id/trace`
    - view all requirements in tabular form with traceability
        - id, title, dependency, children

- `/projects/:id/tasks`
    - view all tasks
    - create new task based on a requirement

## Components

- `NavBar`
    - light/dark mode toggle
- `SideBar`
    - `Projects` : go back to dashboard
    - `Settings`
    - Visible only when viewing project
        - `Requirements`: view all requirements in tabular form
        - `Visualize`
        - `Trace`
        - `Task`
- `Card` (pops: {title: string, img?:string, desc?:string})
