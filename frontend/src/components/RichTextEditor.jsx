import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

/**
 * @typedef {Object} ToolbarAction
 * @property {string} label
 * @property {string} title
 * @property {(editor: import("@tiptap/react").Editor) => boolean} isActive
 * @property {(editor: import("@tiptap/react").Editor) => void} run
 */

/** Only formatting the backend sanitizer keeps is offered here. @type {ToolbarAction[]} */
const ACTIONS = [
  {
    label: "B",
    title: "Bold",
    isActive: (e) => e.isActive("bold"),
    run: (e) => e.chain().focus().toggleBold().run(),
  },
  {
    label: "I",
    title: "Italic",
    isActive: (e) => e.isActive("italic"),
    run: (e) => e.chain().focus().toggleItalic().run(),
  },
  {
    label: "S",
    title: "Strikethrough",
    isActive: (e) => e.isActive("strike"),
    run: (e) => e.chain().focus().toggleStrike().run(),
  },
  {
    label: "H1",
    title: "Heading 1",
    isActive: (e) => e.isActive("heading", { level: 1 }),
    run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    label: "H2",
    title: "Heading 2",
    isActive: (e) => e.isActive("heading", { level: 2 }),
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: "Bullets",
    title: "Bullet list",
    isActive: (e) => e.isActive("bulletList"),
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Numbers",
    title: "Numbered list",
    isActive: (e) => e.isActive("orderedList"),
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    label: "Quote",
    title: "Quote",
    isActive: (e) => e.isActive("blockquote"),
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
];

/**
 * Rich text editor with a formatting toolbar. It outputs HTML through onChange.
 * The editor keeps its own state, so initialContent is only read when it mounts.
 * @param {{initialContent?: string, onChange: (html: string) => void, disabled?: boolean}} props
 * @returns {JSX.Element | null}
 */
const RichTextEditor = ({
  initialContent = "",
  onChange,
  disabled = false,
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        horizontalRule: false,
      }),
    ],
    content: initialContent,
    editable: !disabled,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        class: "rich-content min-h-64 px-5 py-4 focus:outline-none",
        "aria-label": "Note content",
      },
    },
    onUpdate: ({ editor: current }) =>
      onChange(current.isEmpty ? "" : current.getHTML()),
  });

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);

  if (!editor) return null;

  return (
    <div className="rounded-control border border-bone bg-paper-white focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-harvest-flame">
      <div className="flex flex-wrap gap-1 border-b border-mist-gray p-2">
        {ACTIONS.map((action) => (
          <button
            key={action.title}
            type="button"
            title={action.title}
            aria-pressed={action.isActive(editor)}
            disabled={disabled}
            onClick={() => action.run(editor)}
            className={`rounded-control px-3 py-1.5 text-sm font-semibold hover:bg-cream-canvas disabled:opacity-50 ${
              action.isActive(editor) ? "bg-marigold-glow" : ""
            }`}
          >
            {action.label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;
