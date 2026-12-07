import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * Typographie française des textes de l'interface : une espace insécable à l'intérieur
 * des guillemets et avant « : ; ! ? », pour qu'aucun signe ne se retrouve seul en début
 * de ligne. Lu dans le source : seuls les textes comptent, pas le code ni les commentaires.
 */
function frenchTexts(): string[] {
  const path = fileURLToPath(new URL("../../src/i18n/fr.ts", import.meta.url));
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const texts: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
      texts.push(node.text);
    else if (ts.isTemplateExpression(node))
      texts.push(
        node.head.text,
        ...node.templateSpans.map((span) => span.literal.text),
      );
    ts.forEachChild(node, visit);
  };
  visit(source);
  return texts;
}

describe("typographie des textes français", () => {
  const texts = frenchTexts();

  it("lit bien les textes", () => {
    expect(texts.length).toBeGreaterThan(500);
  });

  it("espace insécable avant : ; ! ? et à l'intérieur des guillemets", () => {
    const wrong = texts.filter((text) => / [:;!?»]|« /.test(text));
    expect(wrong).toEqual([]);
  });
});
