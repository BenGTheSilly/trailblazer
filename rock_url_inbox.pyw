"""TrailBlazer Rock URL Inbox — Desktop GUI for queuing climbing/boulder URLs."""

from datetime import datetime, timezone
import json
import os
import tkinter as tk
from tkinter import messagebox, ttk

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
JSON_PATH = os.path.join(DATA_DIR, "rock_urls.json")
TXT_PATH = os.path.join(DATA_DIR, "rock_urls.txt")
ICO_PATH = os.path.join(BASE_DIR, "assets", "trailblazer-shark.ico")

# TrailBlazer palette
TAN_BG = "#F3E5D0"
TAN_CARD = "#E8D2B5"
BURNT_ORANGE = "#D96B27"
TERRACOTTA = "#B83A24"
ESPRESSO = "#3A2218"
YELLOW = "#EAB308"
WHITE_WARM = "#FBF5EC"


def normalize_url(url: str) -> str:
    return url.strip()


def load_store() -> dict:
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(JSON_PATH):
        return {"urls": []}
    try:
        with open(JSON_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, dict) and isinstance(data.get("urls"), list):
            return data
    except (OSError, json.JSONDecodeError):
        pass
    return {"urls": []}


def save_store(data: dict) -> None:
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")

    lines = [
        "# TrailBlazer Rock URL Inbox",
        '# Say "swarm the rock url" in chat to import pending URLs without duplicates.',
        "",
    ]
    for item in data.get("urls", []):
        status = item.get("status", "pending")
        url = item.get("url", "")
        note = item.get("note", "")
        summary = item.get("summary", "")
        parts = [f"[{status}]", url]
        if note:
            parts.append(f"| note: {note}")
        if summary:
            parts.append(f"| {summary}")
        lines.append(" ".join(parts))

    with open(TXT_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(lines).rstrip() + "\n")


class RockUrlInboxApp(tk.Tk):
    def __init__(self) -> None:
        super().__init__()
        self.title("TrailBlazer — Rock URL Inbox")
        self.geometry("860x640")
        self.minsize(720, 520)
        self.configure(bg=TAN_BG)

        if os.path.exists(ICO_PATH):
            try:
                self.iconbitmap(ICO_PATH)
            except tk.TclError:
                pass

        self.store = load_store()
        self._configure_styles()
        self._build_ui()
        self.refresh_table()

    def _configure_styles(self) -> None:
        style = ttk.Style(self)
        style.theme_use("clam")
        style.configure(
            "Trail.Treeview",
            background=WHITE_WARM,
            fieldbackground=WHITE_WARM,
            foreground=ESPRESSO,
            rowheight=28,
            borderwidth=0,
            font=("Segoe UI", 10),
        )
        style.configure(
            "Trail.Treeview.Heading",
            background=TAN_CARD,
            foreground=ESPRESSO,
            relief="flat",
            font=("Segoe UI", 10, "bold"),
        )
        style.map(
            "Trail.Treeview",
            background=[("selected", BURNT_ORANGE)],
            foreground=[("selected", "#FFFFFF")],
        )

    def _build_ui(self) -> None:
        # Header banner
        header = tk.Frame(self, bg=TERRACOTTA, padx=18, pady=14)
        header.pack(fill="x")

        title_row = tk.Frame(header, bg=TERRACOTTA)
        title_row.pack(fill="x")
        tk.Label(
            title_row,
            text="TrailBlazer Rock URL Inbox",
            bg=TERRACOTTA,
            fg=TAN_BG,
            font=("Segoe UI", 16, "bold"),
        ).pack(side="left")

        self.count_label = tk.Label(
            title_row,
            text="",
            bg=TERRACOTTA,
            fg=YELLOW,
            font=("Segoe UI", 10, "bold"),
        )
        self.count_label.pack(side="right")

        tk.Label(
            header,
            text="Paste Mountain Project, 27 Crags, or climbing/bouldering links below to queue them for TrailBlazer.",
            bg=TERRACOTTA,
            fg=TAN_CARD,
            font=("Segoe UI", 9),
        ).pack(anchor="w", pady=(3, 0))

        # Input card
        input_card = tk.Frame(
            self,
            bg=TAN_CARD,
            padx=14,
            pady=12,
            highlightbackground=ESPRESSO,
            highlightthickness=1,
        )
        input_card.pack(fill="x", padx=16, pady=(14, 10))

        tk.Label(
            input_card,
            text="URLs (one per line):",
            bg=TAN_CARD,
            fg=ESPRESSO,
            font=("Segoe UI", 10, "bold"),
        ).pack(anchor="w")

        self.url_text = tk.Text(
            input_card,
            height=4,
            bg=WHITE_WARM,
            fg=ESPRESSO,
            insertbackground=ESPRESSO,
            relief="flat",
            font=("Consolas", 10),
            padx=8,
            pady=6,
            highlightbackground=BURNT_ORANGE,
            highlightthickness=1,
        )
        self.url_text.pack(fill="x", pady=(4, 10))

        note_row = tk.Frame(input_card, bg=TAN_CARD)
        note_row.pack(fill="x")

        tk.Label(
            note_row,
            text="Optional Note:",
            bg=TAN_CARD,
            fg=ESPRESSO,
            font=("Segoe UI", 10, "bold"),
        ).pack(side="left")

        self.note_entry = tk.Entry(
            note_row,
            bg=WHITE_WARM,
            fg=ESPRESSO,
            insertbackground=ESPRESSO,
            relief="flat",
            font=("Segoe UI", 10),
            highlightbackground=BURNT_ORANGE,
            highlightthickness=1,
        )
        self.note_entry.pack(side="left", fill="x", expand=True, padx=(8, 10), ipady=4)

        tk.Button(
            note_row,
            text="Add URL(s)",
            command=self.add_urls,
            bg=BURNT_ORANGE,
            fg="#FFFFFF",
            activebackground=TERRACOTTA,
            activeforeground="#FFFFFF",
            relief="flat",
            font=("Segoe UI", 10, "bold"),
            padx=16,
            pady=5,
            cursor="hand2",
        ).pack(side="right")

        # Status bar above table
        status_row = tk.Frame(self, bg=TAN_BG)
        status_row.pack(fill="x", padx=16, pady=(2, 4))

        self.feedback_label = tk.Label(
            status_row,
            text="Ready.",
            bg=TAN_BG,
            fg=ESPRESSO,
            font=("Segoe UI", 9, "italic"),
        )
        self.feedback_label.pack(side="left")

        # Treeview list
        table_frame = tk.Frame(
            self,
            bg=ESPRESSO,
            bd=1,
        )
        table_frame.pack(fill="both", expand=True, padx=16, pady=(0, 10))

        columns = ("status", "url", "note", "summary")
        self.tree = ttk.Treeview(
            table_frame,
            columns=columns,
            show="headings",
            style="Trail.Treeview",
            selectmode="extended",
        )
        self.tree.heading("status", text="Status")
        self.tree.heading("url", text="URL")
        self.tree.heading("note", text="Note")
        self.tree.heading("summary", text="Import Summary")

        self.tree.column("status", width=90, minwidth=80, stretch=False, anchor="center")
        self.tree.column("url", width=330, minwidth=200, stretch=True)
        self.tree.column("note", width=180, minwidth=120, stretch=True)
        self.tree.column("summary", width=210, minwidth=120, stretch=True)

        self.tree.tag_configure("pending", foreground=TERRACOTTA)
        self.tree.tag_configure("imported", foreground="#2D6A4F")

        vsb = ttk.Scrollbar(table_frame, orient="vertical", command=self.tree.yview)
        self.tree.configure(yscrollcommand=vsb.set)
        self.tree.pack(side="left", fill="both", expand=True)
        vsb.pack(side="right", fill="y")

        # Action buttons
        btn_row = tk.Frame(self, bg=TAN_BG)
        btn_row.pack(fill="x", padx=16, pady=(0, 8))

        tk.Button(
            btn_row,
            text="Remove Selected",
            command=self.remove_selected,
            bg=TERRACOTTA,
            fg="#FFFFFF",
            activebackground=ESPRESSO,
            activeforeground="#FFFFFF",
            relief="flat",
            font=("Segoe UI", 9, "bold"),
            padx=12,
            pady=5,
            cursor="hand2",
        ).pack(side="left")

        tk.Button(
            btn_row,
            text="Clear Imported",
            command=self.clear_imported,
            bg=TAN_CARD,
            fg=ESPRESSO,
            activebackground=BURNT_ORANGE,
            activeforeground="#FFFFFF",
            relief="flat",
            font=("Segoe UI", 9, "bold"),
            padx=12,
            pady=5,
            cursor="hand2",
        ).pack(side="left", padx=(8, 0))

        tk.Button(
            btn_row,
            text="Reload List",
            command=self.reload_from_disk,
            bg=TAN_CARD,
            fg=ESPRESSO,
            activebackground=BURNT_ORANGE,
            activeforeground="#FFFFFF",
            relief="flat",
            font=("Segoe UI", 9, "bold"),
            padx=12,
            pady=5,
            cursor="hand2",
        ).pack(side="right")

        # Footer
        footer = tk.Frame(self, bg=ESPRESSO, padx=16, pady=8)
        footer.pack(fill="x")
        tk.Label(
            footer,
            text='Say "swarm the rock url" in chat to import pending URLs without duplicates.',
            bg=ESPRESSO,
            fg=YELLOW,
            font=("Segoe UI", 9, "bold"),
        ).pack(anchor="w")

    def refresh_table(self) -> None:
        for row_id in self.tree.get_children():
            self.tree.delete(row_id)

        urls = self.store.get("urls", [])
        pending_count = 0
        imported_count = 0

        for idx, item in enumerate(urls):
            status = item.get("status", "pending")
            if status == "imported":
                imported_count += 1
            else:
                pending_count += 1
            tag = "imported" if status == "imported" else "pending"
            self.tree.insert(
                "",
                "end",
                iid=str(idx),
                values=(
                    status,
                    item.get("url", ""),
                    item.get("note", ""),
                    item.get("summary", ""),
                ),
                tags=(tag,),
            )

        self.count_label.config(text=f"{pending_count} pending  •  {imported_count} imported")

    def add_urls(self) -> None:
        raw_lines = self.url_text.get("1.0", "end").splitlines()
        note = self.note_entry.get().strip()
        candidates = [normalize_url(line) for line in raw_lines if normalize_url(line)]

        if not candidates:
            messagebox.showinfo("No URLs", "Paste at least one URL (one per line) first.")
            return

        existing_urls = {
            normalize_url(item.get("url", "")).lower()
            for item in self.store.get("urls", [])
        }
        now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

        added = 0
        skipped = 0
        for url in candidates:
            key = url.lower()
            if key in existing_urls:
                skipped += 1
                continue
            existing_urls.add(key)
            self.store["urls"].append(
                {
                    "url": url,
                    "note": note,
                    "status": "pending",
                    "addedAt": now_iso,
                    "importedAt": None,
                    "summary": "",
                }
            )
            added += 1

        save_store(self.store)
        self.url_text.delete("1.0", "end")
        self.note_entry.delete(0, "end")
        self.refresh_table()
        self.feedback_label.config(
            text=f"Added {added} URL(s)" + (f" ({skipped} duplicate(s) skipped)." if skipped else ".")
        )

    def remove_selected(self) -> None:
        selected = self.tree.selection()
        if not selected:
            self.feedback_label.config(text="Select one or more rows to remove.")
            return
        indices = {int(iid) for iid in selected}
        self.store["urls"] = [
            item for idx, item in enumerate(self.store.get("urls", [])) if idx not in indices
        ]
        save_store(self.store)
        self.refresh_table()
        self.feedback_label.config(text=f"Removed {len(indices)} item(s).")

    def clear_imported(self) -> None:
        before = len(self.store.get("urls", []))
        self.store["urls"] = [
            item for item in self.store.get("urls", []) if item.get("status") != "imported"
        ]
        removed = before - len(self.store["urls"])
        save_store(self.store)
        self.refresh_table()
        self.feedback_label.config(text=f"Cleared {removed} imported item(s).")

    def reload_from_disk(self) -> None:
        self.store = load_store()
        self.refresh_table()
        self.feedback_label.config(text="Reloaded from data/rock_urls.json.")


if __name__ == "__main__":
    app = RockUrlInboxApp()
    app.mainloop()
