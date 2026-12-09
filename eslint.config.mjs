import js from "@eslint/js";

const unusedVariables = ["warn", {
  vars: "local",
  args: "after-used",
  argsIgnorePattern: "^_",
  caughtErrors: "none",
  ignoreRestSiblings: false
}];

async function loadOptionalConfig(packageName, getConfig) {
  let moduleUrl;
  try {
    moduleUrl = import.meta.resolve(packageName);
  } catch (error) {
    if (error.code === "ERR_MODULE_NOT_FOUND") {
      return [];
    }
    throw error;
  }
  return getConfig(await import(moduleUrl));
}

function scopeConfigs(configs, files) {
  return configs.map(config => config.files ? config : { ...config, files });
}

function getTsConfig({ configs }) {
  const files = ["**/*.ts", "**/*.tsx"];
  return [
    ...scopeConfigs(configs.recommended, files),
    {
      files,
      rules: {
        "no-unused-vars": "off",
        "@typescript-eslint/no-unused-vars": unusedVariables,
        "@typescript-eslint/prefer-as-const": "off",
        "@typescript-eslint/no-empty-function": "off",
        "@typescript-eslint/no-empty-interface": "off",
        "@typescript-eslint/no-inferrable-types": "off",
        "@typescript-eslint/no-namespace": "off",
        "@typescript-eslint/no-non-null-assertion": "off",
        "@typescript-eslint/no-this-alias": "off",
        "@typescript-eslint/no-unnecessary-type-constraint": "off",
        "@typescript-eslint/no-var-requires": "off",
        "@typescript-eslint/triple-slash-reference": "off",
        "@typescript-eslint/prefer-namespace-keyword": "off",
        "@typescript-eslint/no-require-imports": "off",
        "@typescript-eslint/no-empty-object-type": "off"
      }
    }
  ];
}

function getMdxConfig(mdx) {
  return [
    {
      ...mdx.flat,
      processor: mdx.createRemarkProcessor({ lintCodeBlocks: true, languageMapper: {} })
    },
    {
      ...mdx.flatCodeBlocks,
      rules: { ...mdx.flatCodeBlocks.rules, "prettier/prettier": "off" }
    }
  ];
}

function getSvelteConfig({ configs }) {
  const files = ["**/*.svelte"];
  return [
    ...scopeConfigs(configs["flat/recommended"], files),
    {
      files,
      rules: {
        "svelte/no-at-html-tags": "off",
        "svelte/no-target-blank": "off",
        "svelte/valid-compile": ["error", { ignoreWarnings: true }]
      }
    }
  ];
}

export default [
  js.configs.recommended,
  {
    files: ["**/*.jsx", "**/*.es6"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } }
  },
  {
    rules: {
      "no-undef": "off",
      "no-fallthrough": "off",
      "no-mixed-spaces-and-tabs": "off",
      "no-redeclare": "off",
      "no-with": "off",
      "no-prototype-builtins": "off",
      "no-misleading-character-class": "off",
      "no-async-promise-executor": "off",
      "no-import-assign": "off",
      "no-sparse-arrays": "off",
      "no-useless-escape": "off",
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-unused-vars": unusedVariables,
      "no-warning-comments": ["warn", { terms: ["todo", "fixme", "xxx"], location: "start" }]
    }
  },
  ...await loadOptionalConfig("typescript-eslint", getTsConfig),
  ...await loadOptionalConfig("eslint-plugin-astro", ({ configs }) => scopeConfigs(configs.recommended, ["**/*.astro"])),
  ...await loadOptionalConfig("eslint-plugin-mdx", getMdxConfig),
  ...await loadOptionalConfig("eslint-plugin-svelte", getSvelteConfig)
];
