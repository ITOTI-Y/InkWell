import eslint from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPluginVue from "eslint-plugin-vue";
import globals from "globals";
import typescriptEslint from "typescript-eslint";

const INTERFACE_TEXT_NAME = "(Label|Title|Text|Hint|Message|Description|Placeholder)$";

const INTERFACE_RULES = [
  {
    selector:
      'ConditionalExpression[test.operator="instanceof"][test.right.name="Error"][consequent.property.name="message"]',
    message:
      "Error messages are English. Show errors with error_label(), store them with failure_code().",
  },
  {
    selector:
      'CallExpression[callee.name="t"] > ObjectExpression > Property > MemberExpression[property.name="message"]',
    message: "Error messages are English. Pass error_label(t, error) to the translated sentence.",
  },
  {
    selector: `CallExpression[callee.name="withDefaults"] > ObjectExpression > Property[key.name=/${INTERFACE_TEXT_NAME}/][value.value=/[A-Za-z]{2}/]`,
    message: "An English default hides a missing translation. Make the prop required.",
  },
  {
    selector: 'MemberExpression[object.name="navigator"][property.name="clipboard"]',
    message: "The clipboard is missing on plain-HTTP pages. Use copy_text() from ui/clipboard.ts.",
  },
  {
    selector:
      'CallExpression[callee.object.name=/^(window|document)$/][callee.property.name="addEventListener"][arguments.0.value="keydown"][arguments.length=2]',
    message:
      "Keys typed in the studio do not reach the page. Use on_page_keydown() from ui/keyboard.ts.",
  },
];

export default typescriptEslint.config(
  {
    ignores: [
      "**/dist/**",
      "docs/_dev/**",
      "output/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
      "apps/extension/public/vocabulary/**/*.msgpack.gz",
    ],
  },
  eslint.configs.recommended,
  ...typescriptEslint.configs.strictTypeChecked,
  ...eslintPluginVue.configs["flat/recommended"],
  {
    files: ["**/*.{ts,vue}"],
    languageOptions: {
      parserOptions: {
        parser: typescriptEslint.parser,
        extraFileExtensions: [".vue"],
        projectService: {
          allowDefaultProject: ["*.config.ts"],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    ...typescriptEslint.configs.disableTypeChecked,
    files: ["**/*.{cjs,js,mjs}"],
  },
  {
    files: ["**/*.{spec,test}.ts"],
    rules: {
      "@typescript-eslint/no-confusing-void-expression": "off",
      "@typescript-eslint/no-deprecated": "off",
      "@typescript-eslint/no-invalid-void-type": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-unnecessary-type-assertion": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/restrict-template-expressions": "off",
      "@typescript-eslint/unbound-method": "off",
    },
  },
  {
    files: ["tests/harness/src/media_dialogs_host.ts"],
    rules: {
      // The browser smoke harness intentionally keeps each selectable panel in one source file.
      "vue/one-component-per-file": "off",
    },
  },
  {
    files: ["packages/core/src/capability_registry.ts"],
    rules: {
      "@typescript-eslint/no-unnecessary-type-parameters": "off",
    },
  },
  {
    files: ["apps/extension/src/host/tavern_helper_host.ts"],
    rules: {
      "@typescript-eslint/require-await": "off",
    },
  },
  {
    files: ["apps/extension/src/**/*.{js,ts,vue}"],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ["apps/extension/src/ui/**/*.{ts,vue}"],
    ignores: [
      "**/*.test.ts",
      "apps/extension/src/ui/clipboard.ts",
      "apps/extension/src/ui/keyboard.ts",
    ],
    rules: {
      "no-restricted-syntax": ["error", ...INTERFACE_RULES],
      "vue/no-restricted-syntax": ["error", ...INTERFACE_RULES],
      "vue/no-bare-strings-in-template": [
        "error",
        {
          allowlist: [
            "(",
            ")",
            ".",
            "/",
            "#",
            "%",
            "*",
            "+",
            "-",
            ":",
            "·",
            "x",
            "×",
            "PNG / WebP / JPEG",
          ],
        },
      ],
    },
  },
  {
    files: [
      "apps/extension/scripts/**/*.{cjs,js,mjs,ts}",
      "tools/**/*.{cjs,js,mjs,ts}",
      "tests/harness/**/*.{cjs,js,mjs}",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
  eslintConfigPrettier,
);
