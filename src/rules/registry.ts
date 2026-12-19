import type { RuleRegistryEntry, PresetName } from "../types.js";
import noDeprecatedWatchCallback from "./no-deprecated-watch-callback.js";
import noDoubleRegister from "./no-double-register.js";
import noEmptyUsefieldarrayAction from "./no-empty-usefieldarray-action.js";
import noFormMethodsObjectInDeps from "./no-form-methods-object-in-deps.js";
import noNestedFormProvider from "./no-nested-form-provider.js";
import noRegisterBracketSyntax from "./no-register-bracket-syntax.js";
import noStackedUsefieldarrayActions from "./no-stacked-usefieldarray-actions.js";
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

export const ruleRegistry: readonly RuleRegistryEntry[] = [
  {
    name: "no-deprecated-watch-callback",
    rule: noDeprecatedWatchCallback,
    recommended: "warn",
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
    name: "no-stacked-usefieldarray-actions",
    rule: noStackedUsefieldarrayActions,
    strict: "warn",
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
  { name: "no-undefined-set-value", rule: noUndefinedSetValue },
  {
    name: "no-undefined-controller-on-change",
    rule: noUndefinedControllerOnChange,
  },
  { name: "no-duplicate-usefieldarray", rule: noDuplicateUsefieldarray },
  { name: "no-discarded-handle-submit", rule: noDiscardedHandleSubmit },
  { name: "no-unsubscribed-subscribe", rule: noUnsubscribedSubscribe },
  { name: "no-unawaited-trigger", rule: noUnawaitedTrigger },
  {
    name: "no-unsupported-controller-rules",
    rule: noUnsupportedControllerRules,
  },
  {
    name: "no-conflicting-form-validation",
    rule: noConflictingFormValidation,
  },
  { name: "no-conditional-formstate-read", rule: noConditionalFormstateRead },
  {
    name: "no-should-unregister-in-field-array",
    rule: noShouldUnregisterInFieldArray,
  },
  { name: "no-reset-in-submit-handler", rule: noResetInSubmitHandler },
  {
    name: "no-register-rules-with-resolver",
    rule: noRegisterRulesWithResolver,
  },
  { name: "no-form-mutation-during-render", rule: noFormMutationDuringRender },
  { name: "no-bare-watch", rule: noBareWatch },
  { name: "no-inline-resolver-schema", rule: noInlineResolverSchema },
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
          : (entry.recommended ??
            (preset === "strict" ? entry.strict : undefined));
      return severity
        ? [[`better-react-hook-form/${entry.name}`, severity]]
        : [];
    }),
  );
}
