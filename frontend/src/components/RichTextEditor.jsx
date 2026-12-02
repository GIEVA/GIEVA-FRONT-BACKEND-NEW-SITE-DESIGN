import { useMemo, useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Box } from "@mui/material";
import { uploadProjectImage } from "../services/projectService";

export default function RichTextEditor({ value, onChange, onError, minHeight = 220 }) {
  const quillRef = useRef(null);

  const imageHandler = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const url = await uploadProjectImage(file);
        const editor = quillRef.current.getEditor();
        const range = editor.getSelection(true);
        editor.insertEmbed(range.index, "image", url, "user");
        editor.setSelection(range.index + 1);
      } catch (err) {
        onError?.("Image upload failed");
      }
    };
    input.click();
  };

  // must be memoized, otherwise the editor loses focus on every keystroke
  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ color: [] }, { background: [] }],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ align: [] }],
          ["blockquote", "link", "image"],
          ["clean"],
        ],
        handlers: { image: imageHandler },
      },
    }),
    []
  );

  return (
    <Box sx={{
      "& .ql-toolbar": { borderColor: "#E6E9F0", borderRadius: "8px 8px 0 0" },
      "& .ql-container": { borderColor: "#E6E9F0", borderRadius: "0 0 8px 8px", fontSize: 14 },
      "& .ql-editor": { minHeight, maxHeight: 420, overflowY: "auto" },
      "& .ql-editor img": { maxWidth: "100%", height: "auto" },
    }}>
      <ReactQuill ref={quillRef} theme="snow" value={value} onChange={onChange} modules={modules} />
    </Box>
  );
}