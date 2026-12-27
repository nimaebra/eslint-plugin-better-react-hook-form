import type { TSESLint } from "@typescript-eslint/utils";
import { setSourceSettings } from "./settings.js";

export interface BetterReactHookFormDocs {
  description: string;
  recommended?: boolean;
  requiresTypeChecking?: boolean;
}

type NamedCreateRuleMeta<
  MessageIds extends string,
  Options extends readonly unknown[],
> = {
  docs: BetterReactHookFormDocs & Omit<TSESLint.RuleMetaDataDocs, "url">;
} & Omit<
  TSESLint.RuleMetaData<MessageIds, BetterReactHookFormDocs, Options>,
  "docs"
>;

interface RuleConfig<
  Options extends readonly unknown[],
  MessageIds extends string,
> {
  name: string;
  meta: NamedCreateRuleMeta<MessageIds, Options>;
  defaultOptions: Readonly<Options>;
  create: (
    context: Readonly<TSESLint.RuleContext<MessageIds, Options>>,
    options: Readonly<Options>,
  ) => TSESLint.RuleListener;
}

export type RuleModuleWithName<
  MessageIds extends string,
  Options extends readonly unknown[] = [],
> = TSESLint.RuleModule<MessageIds, Options, BetterReactHookFormDocs> & {
  name: string;
};

/** Create a typed ESLint rule with a canonical documentation URL and no runtime utils dependency. */
export function createRule<
  Options extends readonly unknown[],
  MessageIds extends string,
>({
  name,
  meta,
  defaultOptions,
  create,
}: Readonly<RuleConfig<Options, MessageIds>>): RuleModuleWithName<
  MessageIds,
  Options
> {
  const resolvedDefaultOptions = (meta.defaultOptions ??
    defaultOptions) as Readonly<Options>;
  return {
    name,
    defaultOptions: resolvedDefaultOptions,
    meta: {
      ...meta,
      docs: {
        ...meta.docs,
        url: `https://github.com/nimaebra/eslint-plugin-better-react-hook-form/blob/main/docs/rules/${name}.md`,
      },
    },
    create(context) {
      setSourceSettings(context.sourceCode, context.settings);
      const options = (
        context.options.length ? context.options : resolvedDefaultOptions
      ) as Readonly<Options>;
      return create(context, options);
    },
  };
}
