import type { TSESLint } from "@typescript-eslint/utils";
import type { PresetName } from "../types.js";
import type { BetterReactHookFormDocs } from "../utils/createRule.js";

interface RuleRegistryEntry {
  name: string;
  rule: TSESLint.RuleModule<string, unknown[], BetterReactHookFormDocs>;
  recommended?: "error" | "warn";
  recommendedV8?: "error" | "warn";
  strict?: "error" | "warn";
}
import noDeprecatedWatchCallback from "./no-deprecated-watch-callback.js";
import noDeprecatedWatchComponentNamesProp from "./no-deprecated-watch-component-names-prop.js";
import noDoubleRegister from "./no-double-register.js";
import noEmptyUsefieldarrayAction from "./no-empty-usefieldarray-action.js";
import noFormMethodsObjectInDeps from "./no-form-methods-object-in-deps.js";
import noNestedFormProvider from "./no-nested-form-provider.js";
import noRegisterBracketSyntax from "./no-register-bracket-syntax.js";
import noRemovedFieldArrayKeyName from "./no-removed-field-array-key-name.js";
import noStackedUsefieldarrayActions from "./no-stacked-usefieldarray-actions.js";
import noUnstableMethodInDeps from "./no-unstable-method-in-deps.js";
import preferUseformstateOverFormstateContext from "./prefer-useformstate-over-formstate-context.js";
import usefieldarrayRequireFieldIdKey from "./usefieldarray-require-field-id-key.js";
import noConflictingValueTransforms from "./no-conflicting-value-transforms.js";
import noUndefinedControllerDefaultValue from "./no-undefined-controller-default-value.js";
import noUndefinedSetValue from "./no-undefined-set-value.js";
import noUndefinedControllerOnChange from "./no-undefined-controller-on-change.js";
import noDuplicateUsefieldarray from "./no-duplicate-usefieldarray.js";
import noDiscardedHandleSubmit from "./no-discarded-handle-submit.js";
import noUnsubscribedSubscribe from "./no-unsubscribed-subscribe.js";
import noUnawaitedTrigger from "./no-unawaited-trigger.js";
import noUnsupportedControllerRules from "./no-unsupported-controller-rules.js";
import noConflictingFormValidation from "./no-conflicting-form-validation.js";
import noConditionalFormstateRead from "./no-conditional-formstate-read.js";
import noShouldUnregisterInFieldArray from "./no-should-unregister-in-field-array.js";
import noResetInSubmitHandler from "./no-reset-in-submit-handler.js";
import noRegisterRulesWithResolver from "./no-register-rules-with-resolver.js";
import noFormMutationDuringRender from "./no-form-mutation-during-render.js";
import noBareWatch from "./no-bare-watch.js";
import noInlineResolverSchema from "./no-inline-resolver-schema.js";
import noRegisterPropOverride from "./no-register-prop-override.js";
import noDirectFieldsMutation from "./no-direct-fields-mutation.js";
import noWatchInEventHandler from "./no-watch-in-event-handler.js";
import noSetValueWholeFieldArray from "./no-set-value-whole-field-array.js";
import noFormProviderMethodsProp from "./no-form-provider-methods-prop.js";
import noControllerPropOverride from "./no-controller-prop-override.js";
import noGetValuesInRender from "./no-get-values-in-render.js";
import noIsValidWithOnSubmit from "./no-is-valid-with-on-submit.js";
import noDeprecatedDevtoolsImport from "./no-deprecated-devtools-import.js";
import noBareUseWatch from "./no-bare-use-watch.js";

export const ruleRegistry: readonly RuleRegistryEntry[] = [
  {
    name: "no-deprecated-watch-callback",
    rule: noDeprecatedWatchCallback,
    recommended: "warn",
    recommendedV8: "error",
  },
  {
    name: "no-deprecated-watch-component-names-prop",
    rule: noDeprecatedWatchComponentNamesProp,
    recommendedV8: "error",
  },
  { name: "no-double-register", rule: noDoubleRegister, recommended: "error" },
  {
    name: "no-empty-usefieldarray-action",
    rule: noEmptyUsefieldarrayAction,
    recommended: "error",
  },
  {
    name: "no-form-methods-object-in-deps",
    rule: noFormMethodsObjectInDeps,
    recommended: "error",
  },
  {
    name: "no-nested-form-provider",
    rule: noNestedFormProvider,
    recommended: "warn",
  },
  {
    name: "no-register-bracket-syntax",
    rule: noRegisterBracketSyntax,
    recommended: "error",
  },
  {
    name: "no-removed-field-array-key-name",
    rule: noRemovedFieldArrayKeyName,
    recommendedV8: "error",
  },
  {
    name: "no-stacked-usefieldarray-actions",
    rule: noStackedUsefieldarrayActions,
    strict: "warn",
  },
  {
    name: "no-unstable-method-in-deps",
    rule: noUnstableMethodInDeps,
    recommendedV8: "error",
  },
  {
    name: "prefer-useformstate-over-formstate-context",
    rule: preferUseformstateOverFormstateContext,
    strict: "warn",
  },
  {
    name: "usefieldarray-require-field-id-key",
    rule: usefieldarrayRequireFieldIdKey,
    recommended: "error",
  },
  {
    name: "no-conflicting-value-transforms",
    rule: noConflictingValueTransforms,
    recommended: "error",
  },
  {
    name: "no-undefined-controller-default-value",
    rule: noUndefinedControllerDefaultValue,
    recommended: "error",
  },
  {
    name: "no-undefined-set-value",
    rule: noUndefinedSetValue,
    recommended: "error",
  },
  {
    name: "no-undefined-controller-on-change",
    rule: noUndefinedControllerOnChange,
    recommended: "error",
  },
  {
    name: "no-duplicate-usefieldarray",
    rule: noDuplicateUsefieldarray,
    recommended: "error",
  },
  {
    name: "no-discarded-handle-submit",
    rule: noDiscardedHandleSubmit,
    recommended: "error",
  },
  {
    name: "no-unsubscribed-subscribe",
    rule: noUnsubscribedSubscribe,
    recommended: "error",
  },
  {
    name: "no-unawaited-trigger",
    rule: noUnawaitedTrigger,
    recommended: "error",
  },
  {
    name: "no-unsupported-controller-rules",
    rule: noUnsupportedControllerRules,
    recommended: "error",
  },
  {
    name: "no-conflicting-form-validation",
    rule: noConflictingFormValidation,
    recommended: "error",
  },
  {
    name: "no-conditional-formstate-read",
    rule: noConditionalFormstateRead,
    strict: "warn",
  },
  {
    name: "no-should-unregister-in-field-array",
    rule: noShouldUnregisterInFieldArray,
    strict: "warn",
  },
  {
    name: "no-reset-in-submit-handler",
    rule: noResetInSubmitHandler,
    strict: "warn",
  },
  {
    name: "no-register-rules-with-resolver",
    rule: noRegisterRulesWithResolver,
  },
  { name: "no-form-mutation-during-render", rule: noFormMutationDuringRender },
  { name: "no-bare-watch", rule: noBareWatch, strict: "warn" },
  { name: "no-inline-resolver-schema", rule: noInlineResolverSchema },
  { name: "no-register-prop-override", rule: noRegisterPropOverride },
  { name: "no-direct-fields-mutation", rule: noDirectFieldsMutation },
  { name: "no-watch-in-event-handler", rule: noWatchInEventHandler },
  {
    name: "no-set-value-whole-field-array",
    rule: noSetValueWholeFieldArray,
  },
  {
    name: "no-form-provider-methods-prop",
    rule: noFormProviderMethodsProp,
  },
  {
    name: "no-controller-prop-override",
    rule: noControllerPropOverride,
  },
  {
    name: "no-get-values-in-render",
    rule: noGetValuesInRender,
  },
  {
    name: "no-is-valid-with-on-submit",
    rule: noIsValidWithOnSubmit,
  },
  {
    name: "no-deprecated-devtools-import",
    rule: noDeprecatedDevtoolsImport,
  },
  {
    name: "no-bare-use-watch",
    rule: noBareUseWatch,
  },
];
export const rules = Object.fromEntries(
  ruleRegistry.map((entry) => [entry.name, entry.rule]),
);
export function presetRules(preset: PresetName) {
  return Object.fromEntries(
    ruleRegistry.flatMap((entry) => {
      const severity =
        preset === "all"
          ? "error"
          : preset === "recommendedV8"
            ? (entry.recommendedV8 ?? entry.recommended)
            : preset === "strictV8"
              ? (entry.recommendedV8 ?? entry.recommended ?? entry.strict)
              : (entry.recommended ??
                (preset === "strict" ? entry.strict : undefined));
      return severity
        ? [[`better-react-hook-form/${entry.name}`, severity]]
        : [];
    }),
  );
}
