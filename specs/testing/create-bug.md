# BuggyBoard Create Bug End-to-End Test Plan

## Application Overview

Comprehensive Playwright test plan for the authenticated BuggyBoard create-bug flow. The plan assumes a fresh browser session initialized by tests/seed.spec.ts, starts at /board, and covers modal opening/defaults, severity presentation, required-field validation, successful persistence and board refresh, all close/cancel mechanisms, backdrop behavior, and independent cleanup. Visual severity expectations use the design tokens: HIGH #b84a2e, MID #a67c47, LOW #4a6b5e.

## Test Scenarios

### 1. Create Bug Modal and Happy Paths

**Seed:** `tests/seed.spec.ts`

#### 1.1. Open create-bug modal from board and verify its structure

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Start from the seed state at http://localhost:5173/board while authenticated; do not enter login credentials.
    - expect: The board is visible with its title bar, New Bug button, and bug table.
  2. Click the title-bar button named New Bug.
    - expect: A dialog named Create bug is displayed.
    - expect: The dialog contains labeled Title and Description text controls.
    - expect: The dialog contains a Severity combobox and an Owner text control.
    - expect: The dialog contains Save and Cancel buttons and an upper-right Close control labeled Close (displaying ×).
  3. Close the dialog using Cancel for cleanup.
    - expect: The dialog closes and no bug is added.

#### 1.2. Verify owner default and severity initial state

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the create-bug dialog from the board.
    - expect: The owner control is pre-filled with the current signed-in username, observed as buggy in the seed session.
    - expect: Title and Description are empty.
    - expect: Severity is initially MID.
  2. Inspect the Severity combobox options.
    - expect: Only HIGH, MID, and LOW are offered; the selected label is MID and the control is initially not blank.
  3. Cancel the dialog.
    - expect: The dialog closes without a new board row.

#### 1.3. Verify all severity options and design-system colors

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the create-bug dialog and inspect the Severity combobox.
    - expect: The options are exactly HIGH, MID, and LOW.
  2. Select HIGH.
    - expect: The selected value and text remain HIGH.
    - expect: The dropdown uses the HIGH design state: text color rgb(184, 74, 46) / #b84a2e and a 22% tint of that same HIGH color.
  3. Select MID.
    - expect: The selected value and text remain MID.
    - expect: The dropdown uses MID color rgb(166, 124, 71) / #a67c47 and a 22% tint.
  4. Select LOW.
    - expect: The selected value and text remain LOW.
    - expect: The dropdown uses LOW color rgb(74, 107, 94) / #4a6b5e and a 22% tint.
  5. Cancel the dialog.
    - expect: No bug is saved and the board remains unchanged.

#### 1.4. Create a HIGH bug successfully and refresh the board

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open Create bug.
    - expect: The dialog and owner default are present.
  2. Enter a unique title, for example Playwright HIGH bug {timestamp}; select HIGH; keep Owner as buggy; and enter a description containing special characters, for example Exercise special characters: < & >.
    - expect: All fields retain the exact entered values and HIGH is visibly selected.
  3. Click Save.
    - expect: The dialog closes.
    - expect: The board refreshes and a new row appears for the unique title.
    - expect: The row's Severity is HIGH in uppercase and the row's Owner is buggy.
    - expect: The row receives a new unique integer ID distinct from existing IDs.
  4. Search or locate the unique title on the board and reopen it only if bug viewing/editing is available.
    - expect: The new bug is persisted and can be found after board refresh, with entered title, HIGH severity, and owner. Description persistence is not shown in the board table but should be verified through the API/database or by opening the bug if the existing app supports it.

#### 1.5. Create MID and LOW bugs through the same happy path

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Create a bug with a unique title and MID severity, valid owner and description; click Save.
    - expect: The modal closes and the MID row appears with MID in uppercase and the owner value.
  2. Create another bug with a unique title and LOW severity, valid owner and description; click Save.
    - expect: The modal closes and the LOW row appears with LOW in uppercase and the owner value.
  3. Verify both records remain after a board reload or page refresh.
    - expect: Both unique titles persist in the Open bug table with their respective MID and LOW severities and owners.

#### 1.6. Owner defaults to and can be customized for the current user

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and verify the owner control equals the signed-in user's name.
    - expect: Owner is buggy for the seed session.
  2. Replace Owner with a valid alternate name, fill all other required fields, and save.
    - expect: The bug saves successfully and the board row shows the alternate owner exactly as entered.
  3. Open and cancel a second dialog.
    - expect: A second dialog starts with the current signed-in user's buggy value rather than the previous alternate owner.

### 2. Create Bug Validation and Negative Paths

**Seed:** `tests/seed.spec.ts`

#### 2.1. Save with every required field initially blank

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog without entering any values.
    - expect: The normal owner and MID defaults are present, Title and Description are blank.
  2. Click Save.
    - expect: No bug is created.
    - expect: The dialog remains open.
    - expect: The alert identifies Title is required and Description is required.
    - expect: No row for the blank submission appears on the board.
  3. Close with Cancel.
    - expect: The dialog closes cleanly.

#### 2.2. Title is individually required

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and leave Title blank while filling Severity, Owner, and Description with valid values.
    - expect: The title field is blank and no Title validation alert is visible before submission.
  2. Click Save.
    - expect: The bug is not saved, the dialog remains open, and a Title is required message is displayed.
    - expect: Severity, Owner, and Description values remain in the form.

#### 2.3. Description is individually required

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and fill Title, Severity, and Owner but leave Description blank.
    - expect: Description is visibly blank before submission.
  2. Click Save.
    - expect: The bug is not saved, the dialog remains open, and a Description is required message is displayed.
    - expect: All entered values remain in the form.

#### 2.4. Owner is required and blank owner cannot save

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog, fill Title and Description, select any valid severity, and clear the Owner control.
    - expect: Owner is empty.
  2. Click Save.
    - expect: Per the create-bug specification, the bug is not saved, the dialog remains open, and an Owner is required message is displayed.
    - expect: The board row count is unchanged.
  3. Restore Owner and cancel if the implementation has pre-release differences.
    - expect: The observed result is tracked rather than bypassed, and the failure is reportable for defect triage.

#### 2.5. Severity cannot be left blank in normal UI

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and inspect Severity.
    - expect: Severity starts MID and offers only HIGH, MID, and LOW; there is no blank/placeholder option.
  2. Fill Title and Description and keep Owner, then attempt to save with each valid severity option.
    - expect: Each valid selection saves only when all required fields are populated.
    - expect: No save path allows severity to remain blank through the normal UI.

#### 2.6. Whitespace-only required values are invalid

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and enter spaces or tabs in Title, Owner, or Description fields while supplying valid values for the remaining fields.
    - expect: The fields accept raw entry before submission.
  2. Click Save.
    - expect: Whitespace-only required fields are not treated as valid content; no bug is saved and appropriate required-field feedback is displayed.
    - expect: The dialog remains open.

### 3. Create Bug Dismissal and Modal UX

**Seed:** `tests/seed.spec.ts`

#### 3.1. Cancel with entered data closes without saving

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and enter a unique title, select LOW or MID, change Owner if desired, and enter Description.
    - expect: The dialog retains all entered values.
  2. Record the board's bug count and visible unique titles.
    - expect: The data is not yet on the board.
  3. Click Cancel.
    - expect: The dialog closes.
    - expect: The board count and bug data are unchanged.
    - expect: No database row or board row matches the unsaved title.
  4. Reopen the dialog.
    - expect: A fresh dialog is displayed with Title and Description empty, Owner reset to the current user, and Severity reset to MID.

#### 3.2. Close X with entered data closes without saving

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and enter unsaved data in Title, Severity, Owner, and Description.
    - expect: All entered data is visible in the modal.
  2. Click the upper-right button with accessible name Close.
    - expect: The dialog closes and no bug is saved.
    - expect: The board and bug count remain unchanged.
  3. Reopen the dialog.
    - expect: Old unsaved values are cleared and defaults are restored.

#### 3.3. Escape closes with entered data without saving

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and enter a unique unsaved title plus valid data in the other fields.
    - expect: The modal remains open and retains the values.
  2. Press Escape while focus is in the modal.
    - expect: The dialog closes.
    - expect: No bug is saved and the board count remains unchanged.
  3. Reopen the dialog.
    - expect: The unsaved title is absent and modal defaults are restored.

#### 3.4. Backdrop click does not close or discard data

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and enter a distinctive title and description.
    - expect: The values remain in their controls.
  2. Click in the dimmed backdrop outside the modal bounds, such as a point near the viewport edge not covered by the dialog.
    - expect: The dialog remains open.
    - expect: The entered title and description are preserved.
    - expect: No save or cancel action is triggered and no bug is created.
  3. Cancel the dialog.
    - expect: The modal closes without saving.

#### 3.5. Modal controls preserve consistent theme and layout

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and inspect the heading, close control, fields, Save, and Cancel.
    - expect: Create bug is a clear dialog heading.
    - expect: Close is in the upper-right position.
    - expect: The modal uses the BuggyBoard theme, Savannah Beige #b8ae76 as an accent where used, consistent spacing, and Save/Cancel controls at the bottom.
  2. Tab through all interactive controls.
    - expect: Focus order is logical and each control is keyboard reachable, including Close, Title, Severity, Owner, Description, Cancel, and Save.
  3. Cancel and reopen once.
    - expect: Modal layout and controls are consistent and no stale values remain.

#### 3.6. Rapid or repeated save does not create duplicate bugs

**File:** `tests/create-bug.spec.ts`

**Steps:**
  1. Open the dialog and fill all fields with a unique title and valid values.
    - expect: The form is complete and Save is enabled or actionable.
  2. Perform a normal Save once.
    - expect: Exactly one row with the unique title is created and the dialog closes.
  3. If testing a double-click or Enter-submit edge, immediately repeat the submit action on the live Save control or Enter key.
    - expect: No duplicate bug row or duplicate ID is created after the first successful request; rapid actions must not create two records.
  4. Refresh the board.
    - expect: Only one copy of the unique title remains.
