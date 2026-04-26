// dev-server-setup.js
// Dev server middleware configuration for visual editing
const fs = require("fs");
const path = require("path");
const express = require("express");
const { execSync } = require("child_process");

// ───────────────────────────────────────────────────────────────────────────────
// Variable Edit Handler - For editing dynamic content from traceable sources
// ───────────────────────────────────────────────────────────────────────────────

const EXTENSIONS = [".tsx", ".ts", ".jsx", ".js"];

function resolveSourceFile(source, frontendRoot) {
  let base;

  if (source.startsWith("@/")) {
    base = path.join(frontendRoot, "src", source.slice(2));
  } else if (source.startsWith("./") || source.startsWith("../")) {
    base = path.resolve(frontendRoot, "src", source);
  } else {
    return null;
  }

  for (const ext of EXTENSIONS) {
    const file = base.endsWith(ext) ? base : base + ext;
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      return file;
    }
  }

  if (fs.existsSync(base) && fs.statSync(base).isDirectory()) {
    for (const ext of EXTENSIONS) {
      const indexFile = path.join(base, "index" + ext);
      if (fs.existsSync(indexFile)) {
        return indexFile;
      }
    }
  }

  return null;
}

function validateVariableEdit(change) {
  if (!change.variableName) {
    return { valid: false, error: "Missing variableName" };
  }

  if (change.newValue === undefined) {
    return { valid: false, error: "Missing newValue" };
  }

  if (typeof change.newValue === "string") {
    if (change.newValue.includes("${") || change.newValue.includes("`")) {
      return { valid: false, error: "Template literals not allowed in newValue" };
    }
  }

  return { valid: true };
}

function processVariableEdit(change, frontendRoot, babelTools) {
  const { parser, traverse, generate, t } = babelTools;

  let targetFile;
  if (change.sourceFileAbs) {
    targetFile = change.sourceFileAbs;
  } else if (change.sourceFile) {
    targetFile = resolveSourceFile(change.sourceFile, frontendRoot);
    if (!targetFile) {
      return { success: false, error: `Could not resolve source file: ${change.sourceFile}` };
    }
  } else {
    return { success: false, error: "sourceFile or sourceFileAbs is required for variableEdit" };
  }

  const normalizedTarget = path.normalize(targetFile);
  if (!normalizedTarget.startsWith(frontendRoot) || normalizedTarget.includes("node_modules")) {
    return { success: false, error: `Forbidden path: ${targetFile}` };
  }

  if (!fs.existsSync(targetFile)) {
    return { success: false, error: `File not found: ${targetFile}` };
  }

  const content = fs.readFileSync(targetFile, "utf8");
  let ast;
  try {
    ast = parser.parse(content, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
    });
  } catch (parseError) {
    return { success: false, error: `Parse error: ${parseError.message}` };
  }

  let modified = false;
  let oldValue = null;

  traverse(ast, {
    VariableDeclarator(nodePath) {
      if (!t.isIdentifier(nodePath.node.id)) return;
      if (nodePath.node.id.name !== change.variableName) return;

      if (change.variableLine && nodePath.node.loc?.start.line !== change.variableLine) {
        return;
      }

      const init = nodePath.node.init;
      if (!init) return;

      if (change.arrayIndex !== undefined) {
        if (!t.isArrayExpression(init)) return;

        const elements = init.elements;
        if (change.arrayIndex < 0 || change.arrayIndex >= elements.length) return;

        const element = elements[change.arrayIndex];
        if (!element) return;

        if (change.propertyPath) {
          if (!t.isObjectExpression(element)) return;

          const result = modifyObjectProperty(element, change.propertyPath, change.newValue, t);
          if (result.success) {
            oldValue = result.oldValue;
            modified = true;
          }
        } else {
          oldValue = generate(element).code;
          if (typeof change.newValue === "string") {
            elements[change.arrayIndex] = t.stringLiteral(change.newValue);
          } else if (typeof change.newValue === "number") {
            elements[change.arrayIndex] = t.numericLiteral(change.newValue);
          } else if (typeof change.newValue === "object") {
            elements[change.arrayIndex] = jsonToAst(change.newValue, t);
          }
          modified = true;
        }
      } else if (change.propertyPath) {
        if (!t.isObjectExpression(init)) return;

        const result = modifyObjectProperty(init, change.propertyPath, change.newValue, t);
        if (result.success) {
          oldValue = result.oldValue;
          modified = true;
        }
      } else {
        if (t.isStringLiteral(init)) {
          oldValue = init.value;
          init.value = String(change.newValue);
          modified = true;
        } else if (t.isNumericLiteral(init)) {
          oldValue = init.value;
          init.value = Number(change.newValue);
          modified = true;
        }
      }

      if (modified) nodePath.stop();
    },
  });

  if (!modified) {
    return { success: false, error: `Variable "${change.variableName}" not found or not editable` };
  }

  const { code } = generate(ast, {
    retainLines: true,
    retainFunctionParens: true,
    comments: true,
  });

  fs.writeFileSync(targetFile, code, "utf8");

  return { success: true, file: targetFile, oldValue, newValue: change.newValue };
}

function modifyObjectProperty(objectExpr, propertyPath, newValue, t) {
  const parts = propertyPath.split(".");
  let current = objectExpr;

  for (let i = 0; i < parts.length - 1; i++) {
    const prop = findProperty(current, parts[i], t);
    if (!prop || !t.isObjectExpression(prop.value)) {
      return { success: false };
    }
    current = prop.value;
  }

  const targetPropName = parts[parts.length - 1];
  const targetProp = findProperty(current, targetPropName, t);

  if (!targetProp) return { success: false };

  let oldValue;
  if (t.isStringLiteral(targetProp.value)) {
    oldValue = targetProp.value.value;
    targetProp.value = t.stringLiteral(String(newValue));
    return { success: true, oldValue };
  } else if (t.isNumericLiteral(targetProp.value)) {
    oldValue = targetProp.value.value;
    targetProp.value = t.numericLiteral(Number(newValue));
    return { success: true, oldValue };
  }

  return { success: false };
}

function findProperty(objectExpr, propName, t) {
  if (!t.isObjectExpression(objectExpr)) return null;

  for (const prop of objectExpr.properties) {
    if (t.isObjectProperty(prop)) {
      if (t.isIdentifier(prop.key) && prop.key.name === propName) return prop;
      if (t.isStringLiteral(prop.key) && prop.key.value === propName) return prop;
    }
  }
  return null;
}

function jsonToAst(value, t) {
  if (value === null) return t.nullLiteral();
  if (typeof value === "string") return t.stringLiteral(value);
  if (typeof value === "number") return t.numericLiteral(value);
  if (typeof value === "boolean") return t.booleanLiteral(value);
  if (Array.isArray(value)) return t.arrayExpression(value.map(v => jsonToAst(v, t)));
  if (typeof value === "object") {
    return t.objectExpression(
      Object.entries(value).map(([k, v]) =>
        t.objectProperty(t.identifier(k), jsonToAst(v, t))
      )
    );
  }
  return t.nullLiteral();
}

function getCodeServerPassword() {
  try {
    const conf = fs.readFileSync(
      "/etc/supervisor/conf.d/supervisord_code_server.conf",
      "utf8",
    );
    const match = conf.match(/PASSWORD="([^"]+)"/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

const SUP_PASS = getCodeServerPassword();

function setupDevServer(config) {
  config.setupMiddlewares = (middlewares, devServer) => {
    if (!devServer) throw new Error("webpack-dev-server not defined");
    devServer.app.use(express.json());

    const isAllowedOrigin = (origin) => {
      if (!origin) return false;

      // Allow localhost and 127.0.0.1 on any port
      if (origin.match(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/)) {
        return true;
      }

      // Allow all appspot.com subdomains (for App Engine)
      if (origin.match(/^https:\/\/([a-zA-Z0-9-]+\.)*appspot\.com$/)) {
        return true;
      }

      return false;
    };

    // Health check (no auth)
    devServer.app.get("/ping", (req, res) => {
      res.json({ status: "ok", time: new Date().toISOString() });
    });

    // Protected file editing endpoint with AST processing
    devServer.app.post("/edit-file", (req, res) => {
      const origin = req.get("Origin");
      if (origin && isAllowedOrigin(origin)) {
        res.header("Access-Control-Allow-Origin", origin);
        res.header("Access-Control-Allow-Headers", "Content-Type, x-api-key");
      }

      const key = req.get("x-api-key");
      if (!SUP_PASS || key !== SUP_PASS) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const { changes } = req.body;

      if (!changes || !Array.isArray(changes) || changes.length === 0) {
        return res.status(400).json({ error: "No changes provided" });
      }

      try {
        const edits = [];
        const rejectedChanges = [];

        const parser = require("@babel/parser");
        const traverse = require("@babel/traverse").default;
        const generate = require("@babel/generator").default;
        const t = require("@babel/types");
        const frontendRoot = path.resolve(__dirname, '../..');

        const getRelativePath = (absolutePath) => {
          const rel = path.relative(frontendRoot, absolutePath);
          return '/' + rel;
        };

        const variableEditChanges = changes.filter(c => c.type === "variableEdit");
        const otherChanges = changes.filter(c => c.type !== "variableEdit");

        for (const change of variableEditChanges) {
          console.log(`[backend] Processing variableEdit change:`, {
            sourceFile: change.sourceFile,
            variableName: change.variableName,
            arrayIndex: change.arrayIndex,
            propertyPath: change.propertyPath,
          });

          const validation = validateVariableEdit(change);
          if (!validation.valid) {
            rejectedChanges.push({ change, reason: validation.error });
            continue;
          }

          const result = processVariableEdit(change, frontendRoot, { parser, traverse, generate, t });

          if (result.success) {
            edits.push({
              file: getRelativePath(result.file),
              type: "variableEdit",
              variableName: change.variableName,
              arrayIndex: change.arrayIndex,
              propertyPath: change.propertyPath,
              oldData: result.oldValue,
              newData: result.newValue,
            });

            const timestamp = Date.now();
            try {
              execSync(`git -c user.name="visual-edit" -c user.email="dev@local" add "${result.file}"`);
              execSync(`git -c user.name="visual-edit" -c user.email="dev@local" commit -m "visual_edit_variable_${timestamp}"`);
            } catch (gitError) {
              console.error(`Git commit failed for variableEdit: ${gitError.message}`);
            }
          } else {
            rejectedChanges.push({ change, reason: result.error });
          }
        }

        const changesByFile = {};
        otherChanges.forEach((change) => {
          if (!changesByFile[change.fileName]) {
            changesByFile[change.fileName] = [];
          }
          changesByFile[change.fileName].push(change);
        });

        Object.entries(changesByFile).forEach(([fileName, fileChanges]) => {
          const findFileRecursive = (dir, filename) => {
            try {
              const files = fs.readdirSync(dir, { withFileTypes: true });

              for (const file of files) {
                const fullPath = path.join(dir, file.name);

                if (file.isDirectory()) {
                  if (["node_modules", "public", ".git", "build", "dist", "coverage"].includes(file.name)) {
                    continue;
                  }
                  const found = findFileRecursive(fullPath, filename);
                  if (found) return found;
                } else if (file.isFile()) {
                  const fileBaseName = file.name.replace(/\.(js|jsx|ts|tsx)$/, "");
                  if (fileBaseName === filename) return fullPath;
                }
              }
            } catch (err) {
              // Ignore permission errors
            }
            return null;
          };

          let targetFile = findFileRecursive(frontendRoot, fileName);

          if (!targetFile) {
            targetFile = path.resolve(frontendRoot, "src/components", `${fileName}.js`);
          }

          const normalizedTarget = path.normalize(targetFile);
          const isInFrontend = normalizedTarget.startsWith(frontendRoot) && !normalizedTarget.includes("..");
          const isNodeModules = normalizedTarget.includes("node_modules");
          const isPublic = normalizedTarget.includes("/public/") || normalizedTarget.endsWith("/public");

          if (!isInFrontend || isNodeModules || isPublic) {
            throw new Error(`Forbidden path for file ${fileName}`);
          }

          if (!fs.existsSync(targetFile)) {
            throw new Error(`File not found: ${targetFile}`);
          }

          const currentContent = fs.readFileSync(targetFile, "utf8");

          const ast = parser.parse(currentContent, {
            sourceType: "module",
            plugins: ["jsx", "typescript"],
          });

          const parseJsxChildren = (content) => {
            if (content === undefined) return null;

            const sanitizeMetaAttributes = (node) => {
              if (t.isJSXElement(node)) {
                node.openingElement.attributes = node.openingElement.attributes.filter((attr) => {
                  if (t.isJSXAttribute(attr) && t.isJSXIdentifier(attr.name)) {
                    return !attr.name.name.startsWith("x-");
                  }
                  return true;
                });
                node.children.forEach((child) => sanitizeMetaAttributes(child));
              } else if (t.isJSXFragment(node)) {
                node.children.forEach((child) => sanitizeMetaAttributes(child));
              }
            };

            try {
              const wrapperExpression = parser.parseExpression(
                `(<gjs-wrapper>${content}</gjs-wrapper>)`,
                { sourceType: "module", plugins: ["jsx", "typescript"] },
              );

              if (t.isJSXElement(wrapperExpression)) {
                const innerChildren = wrapperExpression.children || [];
                innerChildren.forEach((child) => sanitizeMetaAttributes(child));
                return innerChildren;
              }
            } catch (parseError) {
              // Fallback to raw text
            }

            return [t.jsxText(content)];
          };

          const changesByLine = {};
          fileChanges.forEach((change) => {
            if (!changesByLine[change.lineNumber]) {
              changesByLine[change.lineNumber] = [];
            }
            changesByLine[change.lineNumber].push(change);
          });

          traverse(ast, {
            JSXOpeningElement: (path) => {
              const lineNumber = path.node.loc?.start.line;
              if (!lineNumber) return;

              const changesAtLine = changesByLine[lineNumber];
              if (!changesAtLine || changesAtLine.length === 0) return;

              const elementName = path.node.name.name;

              changesAtLine.forEach((change) => {
                if (elementName !== change.component) return;

                console.log(`[backend] Processing change type: ${change.type || "legacy"} for element: ${elementName}`);

                if (change.type === "className" && change.className !== undefined) {
                  let classAttr = path.node.attributes.find(
                    (attr) => t.isJSXAttribute(attr) && attr.name.name === "className",
                  );

                  const oldClassName = classAttr?.value?.value || "";

                  if (classAttr) {
                    classAttr.value = t.stringLiteral(change.className);
                  } else {
                    const newClassAttr = t.jsxAttribute(
                      t.jsxIdentifier("className"),
                      t.stringLiteral(change.className),
                    );
                    path.node.attributes.push(newClassAttr);
                  }

                  edits.push({
                    file: getRelativePath(targetFile),
                    lineNumber,
                    element: elementName,
                    type: "className",
                    oldData: oldClassName,
                    newData: change.className,
                  });
                } else if (change.type === "textContent" && (Array.isArray(change.textParts) || change.textContent !== undefined)) {
                  console.log(`[backend] Processing textContent change:`, change.textContent);

                  const parentElementPath = path.parentPath;
                  if (parentElementPath && parentElementPath.isJSXElement()) {
                    const jsxElementNode = parentElementPath.node;
                    const children = jsxElementNode.children || [];
                    const textParts = Array.isArray(change.textParts) ? change.textParts : null;

                    if (textParts) {
                      const textLikeNodes = children.filter(
                        (child) =>
                          t.isJSXText(child) ||
                          (t.isJSXExpressionContainer(child) && t.isStringLiteral(child.expression)),
                      );

                      const oldContent = textLikeNodes.map((child) => {
                        if (t.isJSXText(child)) return child.value || "";
                        if (t.isJSXExpressionContainer(child) && t.isStringLiteral(child.expression)) {
                          return child.expression.value || "";
                        }
                        return "";
                      }).join("");

                      textLikeNodes.forEach((child, index) => {
                        const nextValue = textParts[index] ?? "";
                        if (t.isJSXText(child)) {
                          child.value = nextValue;
                        } else if (t.isJSXExpressionContainer(child) && t.isStringLiteral(child.expression)) {
                          child.expression.value = nextValue;
                        }
                      });

                      if (textParts.length > textLikeNodes.length) {
                        const extraNodes = textParts.slice(textLikeNodes.length).map((part) => t.jsxText(part ?? ""));
                        jsxElementNode.children = [...children, ...extraNodes];
                      }

                      edits.push({
                        file: getRelativePath(targetFile),
                        lineNumber,
                        element: elementName,
                        type: "textContent",
                        oldData: oldContent,
                        newData: textParts.join(""),
                      });
                    } else {
                      let targetTextNode = null;
                      for (const child of children) {
                        if (t.isJSXText(child) && child.value.trim().length > 0) {
                          targetTextNode = child;
                          break;
                        }
                      }

                      const firstTextNode = targetTextNode;
                      const fallbackWhitespaceNode = children.find(
                        (child) => t.isJSXText(child) && child.value.trim().length === 0,
                      );

                      const newContent = change.textContent;
                      let oldContent = "";

                      const preserveWhitespace = (originalValue, updatedCore) => {
                        const leadingWhitespace = (originalValue.match(/^\s*/) || [""])[0];
                        const trailingWhitespace = (originalValue.match(/\s*$/) || [""])[0];
                        return `${leadingWhitespace}${updatedCore}${trailingWhitespace}`;
                      };

                      if (firstTextNode) {
                        oldContent = firstTextNode.value.trim();
                        firstTextNode.value = preserveWhitespace(firstTextNode.value, newContent);
                      } else if (fallbackWhitespaceNode) {
                        oldContent = "";
                        fallbackWhitespaceNode.value = preserveWhitespace(fallbackWhitespaceNode.value, newContent);
                      } else {
                        oldContent = "";
                        jsxElementNode.children = [t.jsxText(newContent), ...children];
                      }

                      edits.push({
                        file: getRelativePath(targetFile),
                        lineNumber,
                        element: elementName,
                        type: "textContent",
                        oldData: oldContent,
                        newData: newContent,
                      });
                    }
                  }
                } else if (change.type === "content" && change.content !== undefined) {
                  console.log(`[backend] Processing content-only change:`, change.content.slice(0, 100));

                  const parentElementPath = path.parentPath;
                  if (parentElementPath && parentElementPath.isJSXElement()) {
                    const oldChildren = parentElementPath.node.children || [];
                    const generate = require("@babel/generator").default;
                    const oldContentAST = { type: "JSXFragment", children: oldChildren };
                    const oldContent = generate(oldContentAST, {}, "").code
                      .replace(/^<>/, "").replace(/<\/>$/, "").trim();

                    const newChildren = parseJsxChildren(change.content);
                    if (newChildren) {
                      parentElementPath.node.children = newChildren;
                    }

                    edits.push({
                      file: getRelativePath(targetFile),
                      lineNumber,
                      element: elementName,
                      type: "content",
                      oldData: oldContent,
                      newData: change.content,
                    });
                  }
                } else {
                  const reason = `Change must have valid type ('className', 'textContent', or 'content'). Received type: ${change.type || 'undefined'}`;
                  rejectedChanges.push({ change, reason, file: getRelativePath(targetFile), lineNumber, element: elementName });
                  console.error(`[backend] REJECTED: ${reason}`, change);
                }
              });

              delete changesByLine[lineNumber];
            },
          });

          const { code } = generate(ast, {
            retainLines: true,
            retainFunctionParens: true,
            comments: true,
          });

          const backupFile = targetFile + ".backup";
          if (fs.existsSync(targetFile)) {
            fs.writeFileSync(backupFile, fs.readFileSync(targetFile, "utf8"), "utf8");
          }

          fs.writeFileSync(targetFile, code, "utf8");

          const timestamp = Date.now();
          try {
            execSync(`git -c user.name="visual-edit" -c user.email="dev@local" add "${targetFile}"`);
            execSync(`git -c user.name="visual-edit" -c user.email="dev@local" commit -m "visual_edit_${timestamp}"`);
          } catch (gitError) {
            console.error(`Git commit failed: ${gitError.message}`);
          }

          if (fs.existsSync(backupFile)) {
            fs.unlinkSync(backupFile);
          }
        });

        const response = { status: "ok", edits };
        if (rejectedChanges.length > 0) response.rejectedChanges = rejectedChanges;
        res.json(response);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    devServer.app.options("/edit-file", (req, res) => {
      const origin = req.get("Origin");
      if (origin && isAllowedOrigin(origin)) {
        res.header("Access-Control-Allow-Origin", origin);
        res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
        res.header("Access-Control-Allow-Headers", "Content-Type, x-api-key");
        res.sendStatus(200);
      } else {
        res.sendStatus(403);
      }
    });

    return middlewares;
  };
  return config;
}

module.exports = setupDevServer;