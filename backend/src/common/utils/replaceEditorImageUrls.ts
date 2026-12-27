import { BadRequestException } from "@nestjs/common";
import { attachementReturnType } from "./file.js";

type EditorNode = {
    type: string;
    attrs?: Record<string, unknown>;
    content?: EditorNode[];
};

export async function replaceEditorImageUrls(document: EditorNode, rawPreviewUrls: string | undefined,
    files: Express.Multer.File[],
    saveImage: (file: Express.Multer.File) => Promise<attachementReturnType>,): Promise<EditorNode> {
    let previewUrls: unknown;

    try {
        previewUrls = JSON.parse(rawPreviewUrls ?? "[]");
    } catch {
        throw new BadRequestException("editor_image_urls must be valid JSON");
    }

    if (!Array.isArray(previewUrls) || !previewUrls.every((url): url is string => typeof url === "string" && url.startsWith("blob:"),)) {
        throw new BadRequestException("editor_image_urls must be an array of blob URLs");
    }

    const nodesByPreview = new Map<string, EditorNode[]>();

    function collectImageNodes(node: EditorNode): void {
        const src = node.attrs?.src;

        if (node.type === "image" && typeof src === "string" && src.startsWith("blob:")) {
            const nodes = nodesByPreview.get(src) ?? [];
            nodes.push(node);
            nodesByPreview.set(src, nodes);
        }

        for (const child of node.content ?? []) {
            collectImageNodes(child);
        }
    }

    collectImageNodes(document);

    if (
        previewUrls.length !== files.length ||
        new Set(previewUrls).size !== previewUrls.length ||
        previewUrls.length !== nodesByPreview.size ||
        previewUrls.some((url) => !nodesByPreview.has(url))
    ) {
        throw new BadRequestException("Editor images do not match the uploaded files");
    }

    const storedUrls = new Map<string, any>();

    for (const [index, file] of files.entries()) {
        const storedUrl = await saveImage(file);
        storedUrls.set(previewUrls[index], storedUrl);
    }

    for (const [previewUrl, storedUrl] of storedUrls) {
        for (const node of nodesByPreview.get(previewUrl) ?? []) {
            node.attrs = { ...node.attrs, src: storedUrl };
        }
    }

    return document;
}