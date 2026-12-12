# /// script
# requires-python = ">=3.10"
# dependencies = ["textual>=8,<9"]
# ///
"""Show a plan as rendered markdown and take notes on passages selected with the mouse.

Done (ctrl+d or the Done button) writes the notes as JSON to --out. Esc or q closes
without writing. Both exit 0, so `tmux display-popup -EE` closes; a crash keeps it open.
"""

import argparse
import json
from pathlib import Path

from textual.app import App, ComposeResult
from textual.binding import Binding
from textual.containers import Horizontal, Vertical, VerticalScroll
from textual.widgets import Button, Footer, Input, Label, MarkdownViewer, Static


class NoteRow(Horizontal):
    """One note in the side list, with its delete button."""

    def __init__(self, note: dict) -> None:
        super().__init__(classes="note")
        self.note = note

    def compose(self) -> ComposeResult:
        quote = self.note.get("quote")
        text = f"> {quote}\n{self.note['text']}" if quote else f"(no quote) {self.note['text']}"
        yield Static(text, markup=False)
        yield Button("Delete", variant="error", compact=True)

    def on_button_pressed(self, event: Button.Pressed) -> None:
        event.stop()
        self.app.notes.remove(self.note)
        self.remove()
        self.app._autosave()


class AnnotateApp(App):
    CSS = """
    #plan { width: 3fr; }
    #side {
        width: 1fr; min-width: 32;
        border-left: thick $accent;
        background: $surface;
        padding: 0 1;
    }
    #filename { text-style: bold; color: $accent; margin-bottom: 1; }
    #hint { color: $text-muted; margin-bottom: 1; }
    #notes { height: 1fr; }
    .note {
        height: auto; margin-bottom: 1;
        border: round $panel;
        padding: 0 1;
    }
    .note Static { width: 1fr; }
    #draft { display: none; height: auto; }
    #draft.open {
        display: block;
        border: round $warning;
        padding: 0 1;
        margin-bottom: 1;
    }
    #draft-quote { color: $warning; margin-bottom: 1; }
    #done { dock: bottom; margin-top: 1; }
    """
    BINDINGS = [
        Binding("n", "note", "Note on selection"),
        Binding("c", "copy", "Copy selection"),
        Binding("ctrl+d", "done", "Done", priority=True),
        Binding("escape", "cancel", "Cancel", priority=True),
        Binding("q", "cancel", "Cancel", show=False),
    ]

    def __init__(self, plan: Path, out: Path) -> None:
        super().__init__()
        self.plan = plan
        self.out = out
        self.notes: list[dict] = []
        self.draft_quote: str | None = None

    def compose(self) -> ComposeResult:
        with Horizontal():
            yield MarkdownViewer(self.plan.read_text(), id="plan", show_table_of_contents=False)
            with Vertical(id="side"):
                yield Label(str(self.plan.name), markup=False, id="filename")
                yield Label("Select text · n = note · c = copy · Ctrl+D = done", id="hint")
                with Vertical(id="draft"):
                    yield Static(id="draft-quote", markup=False)
                    yield Input(placeholder="Type the note, Enter adds it", id="draft-text")
                yield VerticalScroll(id="notes")
                yield Button("Done", id="done", variant="primary")
        yield Footer()

    def on_mount(self) -> None:
        self.title = f"annotate {self.plan.name}"
        self.query_one("#plan").focus()

    def _autosave(self) -> None:
        self.out.write_text(json.dumps(self.notes))

    def action_note(self) -> None:
        quote = (self.screen.get_selected_text() or "").strip()
        self.draft_quote = quote or None
        self.query_one("#draft-quote", Static).update(f"> {quote}" if quote else "(no quote)")
        self.query_one("#draft").add_class("open")
        self.query_one("#draft-text", Input).focus()

    def action_copy(self) -> None:
        text = (self.screen.get_selected_text() or "").strip()
        if text:
            self.copy_to_clipboard(text)
            self.notify("Copied to clipboard")

    def on_input_submitted(self, event: Input.Submitted) -> None:
        text = event.value.strip()
        if text:
            note = {"text": text} if self.draft_quote is None else {"quote": self.draft_quote, "text": text}
            self.notes.append(note)
            self.query_one("#notes", VerticalScroll).mount(NoteRow(note))
            self._autosave()
        self.close_draft()

    def close_draft(self) -> None:
        self.query_one("#draft-text", Input).value = ""
        self.query_one("#draft").remove_class("open")
        self.query_one("#plan").focus()

    def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "done":
            self.action_done()

    def action_done(self) -> None:
        self._autosave()
        self.exit()

    def action_cancel(self) -> None:
        # Esc while typing a note drops the note, not the whole session.
        if self.query_one("#draft").has_class("open"):
            self.close_draft()
        else:
            self.out.unlink(missing_ok=True)
            self.exit()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("plan", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    AnnotateApp(args.plan, args.out).run()


if __name__ == "__main__":
    main()
