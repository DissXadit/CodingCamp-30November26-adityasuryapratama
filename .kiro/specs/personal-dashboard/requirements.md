# Requirements Document

## Introduction

A Personal Dashboard is a single-page web application built with HTML, CSS, and vanilla JavaScript. It runs entirely in the browser with no backend or build step required. The dashboard presents four widgets on one screen: a live greeting with the current date and time, a 25-minute focus (Pomodoro) timer, a to-do list, and a quick-links launcher. All user data is persisted locally using the browser's Local Storage API, so the dashboard works as a standalone web page or as a browser extension new-tab replacement.

## Glossary

- **Dashboard**: The single-page application described in this document.
- **Greeting_Widget**: The header section that displays the current date, time, and a time-of-day greeting message.
- **Timer**: The focus countdown widget that counts down from 25 minutes (1 500 seconds).
- **Todo_List**: The widget that manages a persistent list of tasks.
- **Task**: A single entry in the Todo_List that has text content and a completion state.
- **Link_Manager**: The widget that manages a persistent set of named hyperlinks.
- **Link**: A named URL entry stored and displayed by the Link_Manager.
- **Local_Storage**: The browser's `localStorage` API used for all client-side persistence.
- **Storage_Key_Todos**: The fixed key `"dashboard_todos"` used to persist tasks in Local_Storage.
- **Storage_Key_Links**: The fixed key `"dashboard_links"` used to persist links in Local_Storage.
- **Modern_Browser**: Any current release of Google Chrome, Mozilla Firefox, or Microsoft Edge.

## Requirements

### Requirement 1: Live Date, Time, and Greeting

**User Story:** As a user, I want to see the current date, time, and a contextual greeting when I open the dashboard, so that I have immediate situational awareness without checking another app.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current day of week, month name, day number, and four-digit year on a single line.
2. THE Greeting_Widget SHALL display the current time in 12-hour format with hours, minutes, seconds, and an AM/PM indicator.
3. THE Greeting_Widget SHALL update the displayed time once per second without requiring a page reload.
4. WHEN the local hour is between 05:00 and 11:59 inclusive, THE Greeting_Widget SHALL display the message "Good morning! ☀️".
5. WHEN the local hour is between 12:00 and 16:59 inclusive, THE Greeting_Widget SHALL display the message "Good afternoon! 🌤️".
6. WHEN the local hour is between 17:00 and 20:59 inclusive, THE Greeting_Widget SHALL display the message "Good evening! 🌇".
7. WHEN the local hour is between 21:00 and 04:59 inclusive, THE Greeting_Widget SHALL display the message "Good night! 🌙".

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer with start, stop, and reset controls, so that I can run focused work sessions without leaving the dashboard.

#### Acceptance Criteria

1. THE Timer SHALL initialize with a remaining duration of 1 500 seconds (25:00) each time the page loads.
2. WHEN the user activates the Start button, THE Timer SHALL begin counting down one second per tick.
3. WHILE the Timer is counting down, THE Timer SHALL update the displayed minutes and seconds once per second in MM:SS format.
4. WHILE the Timer is counting down, THE Timer SHALL disable the Start button and enable the Stop button.
5. WHEN the user activates the Stop button, THE Timer SHALL pause the countdown and retain the remaining duration.
6. WHEN the user activates the Reset button, THE Timer SHALL stop any active countdown and restore the remaining duration to 1 500 seconds.
7. WHEN the remaining duration reaches 0, THE Timer SHALL stop the countdown automatically and reflect a finished state in the display.
8. WHILE the remaining duration is 0, THE Timer SHALL disable the Start button.
9. WHILE the Timer is counting down, THE Timer SHALL apply a visual running state to the timer display.
10. WHEN the remaining duration reaches 0, THE Timer SHALL apply a visual finished state to the timer display.

---

### Requirement 3: To-Do List — Add and Display Tasks

**User Story:** As a user, I want to add new tasks and see all my existing tasks displayed, so that I can track what I need to do.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a text input and an Add button for entering new tasks.
2. WHEN the user submits the add-task form with non-empty text, THE Todo_List SHALL append a new Task with that text and a completion state of false.
3. WHEN the user submits the add-task form with non-empty text, THE Todo_List SHALL persist the updated task list to Local_Storage under Storage_Key_Todos.
4. WHEN the user submits the add-task form with non-empty text, THE Todo_List SHALL clear the text input after adding the Task.
5. IF the user submits the add-task form with empty or whitespace-only text, THEN THE Todo_List SHALL ignore the submission and not add a Task.
6. THE Todo_List SHALL enforce a maximum text length of 120 characters per Task.
7. THE Todo_List SHALL load and display all previously persisted tasks from Local_Storage on page load.
8. WHEN no tasks exist, THE Todo_List SHALL display an empty-state message indicating no tasks are present.

---

### Requirement 4: To-Do List — Complete and Delete Tasks

**User Story:** As a user, I want to mark tasks as done and delete tasks I no longer need, so that I can maintain an accurate and clean task list.

#### Acceptance Criteria

1. WHEN the user toggles the checkbox of a Task, THE Todo_List SHALL invert the completion state of that Task.
2. WHEN the user toggles the checkbox of a Task, THE Todo_List SHALL persist the updated task list to Local_Storage under Storage_Key_Todos.
3. WHILE a Task has a completion state of true, THE Todo_List SHALL apply a strikethrough style to the Task text.
4. WHEN the user activates the delete button of a Task, THE Todo_List SHALL remove that Task from the list.
5. WHEN the user activates the delete button of a Task, THE Todo_List SHALL persist the updated task list to Local_Storage under Storage_Key_Todos.

---

### Requirement 5: To-Do List — Edit Tasks

**User Story:** As a user, I want to edit existing task text in place, so that I can correct mistakes without deleting and re-adding tasks.

#### Acceptance Criteria

1. WHEN the user activates the edit button of a Task or double-clicks the Task text, THE Todo_List SHALL replace the Task text with an inline text input pre-filled with the current text.
2. WHILE a Task is in edit mode, THE Todo_List SHALL allow at most one Task to be in edit mode at a time.
3. WHEN the user presses Enter while an inline edit input is focused, THE Todo_List SHALL commit the edit.
4. WHEN the user presses Escape while an inline edit input is focused, THE Todo_List SHALL cancel the edit and restore the original text.
5. WHEN the edit input loses focus, THE Todo_List SHALL commit the edit.
6. WHEN the user commits an edit with non-empty text that differs from the original, THE Todo_List SHALL update the Task text and persist the updated list to Local_Storage under Storage_Key_Todos.
7. IF the user commits an edit with empty or whitespace-only text, THEN THE Todo_List SHALL discard the change and retain the original Task text.

---

### Requirement 6: Quick Links — Add and Display Links

**User Story:** As a user, I want to save named hyperlinks that open in a new tab, so that I can reach my frequently visited sites from the dashboard in one click.

#### Acceptance Criteria

1. THE Link_Manager SHALL provide a name input, a URL input, and an Add button for adding new links.
2. WHEN the user submits the add-link form with both a non-empty name and a valid URL, THE Link_Manager SHALL append a new Link with that name and URL.
3. WHEN the user submits the add-link form with both a non-empty name and a valid URL, THE Link_Manager SHALL persist the updated link list to Local_Storage under Storage_Key_Links.
4. WHEN the user submits the add-link form with both a non-empty name and a valid URL, THE Link_Manager SHALL clear both inputs after adding the Link.
5. WHEN a submitted URL does not begin with "http://" or "https://", THE Link_Manager SHALL prepend "https://" before storing and opening the URL.
6. IF the user submits the add-link form with an empty name or an empty URL field, THEN THE Link_Manager SHALL ignore the submission.
7. IF the user submits the add-link form with a URL that cannot be parsed as a valid URL after scheme normalisation, THEN THE Link_Manager SHALL display a validation error on the URL input and not add the Link.
8. THE Link_Manager SHALL enforce a maximum name length of 30 characters per Link.
9. THE Link_Manager SHALL load and display all previously persisted links from Local_Storage on page load.
10. WHEN no links exist, THE Link_Manager SHALL display an empty-state message indicating no links are present.
11. WHEN the user activates a Link chip, THE Link_Manager SHALL open the Link URL in a new browser tab.

---

### Requirement 7: Quick Links — Remove Links

**User Story:** As a user, I want to remove saved links I no longer need, so that my quick-links panel stays relevant and uncluttered.

#### Acceptance Criteria

1. THE Link_Manager SHALL display a remove button on each Link chip.
2. WHEN the user activates the remove button on a Link chip, THE Link_Manager SHALL remove that Link from the list.
3. WHEN the user activates the remove button on a Link chip, THE Link_Manager SHALL persist the updated link list to Local_Storage under Storage_Key_Links.
4. WHEN the user activates the remove button on a Link chip, THE Link_Manager SHALL keep the focus in the dashboard and not navigate away.

---

### Requirement 8: Data Persistence and Recovery

**User Story:** As a user, I want my tasks and links to survive page reloads and browser restarts, so that I do not lose my data between sessions.

#### Acceptance Criteria

1. THE Dashboard SHALL store all Task data as a JSON array under Storage_Key_Todos in Local_Storage.
2. THE Dashboard SHALL store all Link data as a JSON array under Storage_Key_Links in Local_Storage.
3. WHEN Local_Storage contains valid JSON under Storage_Key_Todos on page load, THE Todo_List SHALL restore and render all persisted Tasks.
4. WHEN Local_Storage contains valid JSON under Storage_Key_Links on page load, THE Link_Manager SHALL restore and render all persisted Links.
5. IF Local_Storage returns invalid JSON for Storage_Key_Todos, THEN THE Todo_List SHALL treat the list as empty and not throw an unhandled error.
6. IF Local_Storage returns invalid JSON for Storage_Key_Links, THEN THE Link_Manager SHALL treat the list as empty and not throw an unhandled error.

---

### Requirement 9: Layout and Visual Design

**User Story:** As a user, I want a clean, readable interface that works on different screen sizes, so that the dashboard is comfortable to use daily.

#### Acceptance Criteria

1. THE Dashboard SHALL arrange the Timer, Todo_List, and Link_Manager widgets in a responsive grid that adapts to the available viewport width.
2. THE Dashboard SHALL apply a minimum card width of 280 px to each widget card, expanding to fill available space.
3. THE Dashboard SHALL apply a dark colour scheme using the CSS custom property tokens defined in the stylesheet.
4. THE Dashboard SHALL use a single CSS file located at `css/style.css` for all styling.
5. THE Dashboard SHALL use a single JavaScript file located at `js/script.js` for all behaviour.

---

### Requirement 10: Browser Compatibility

**User Story:** As a developer, I want the dashboard to work in all Modern_Browsers without a build step, so that any user can open the file directly without installing tools.

#### Acceptance Criteria

1. THE Dashboard SHALL function correctly in the current release of Google Chrome without any build, transpilation, or bundling step.
2. THE Dashboard SHALL function correctly in the current release of Mozilla Firefox without any build, transpilation, or bundling step.
3. THE Dashboard SHALL function correctly in the current release of Microsoft Edge without any build, transpilation, or bundling step.
4. THE Dashboard SHALL use only standard HTML5, CSS3, and ECMAScript 2017 or earlier language features that require no polyfills in Modern_Browsers.
