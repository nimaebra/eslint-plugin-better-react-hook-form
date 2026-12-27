# Configuration presets

All presets are ESLint 10 flat-config arrays exposed on both `plugin.flatConfigs` and `plugin.configs`.

`recommended` targets React Hook Form v7 correctness. `strict` adds subscription, lifecycle, and sequencing warnings on top of `recommended`. `recommendedV8` targets React Hook Form v8 (sets `settings["better-react-hook-form"].reactHookFormVersion` to `"8"`, enables the three v8 migration rules, and escalates `no-deprecated-watch-callback` to an error). `strictV8` combines `recommendedV8` with `strict`'s subscription, lifecycle, and sequencing warnings. `all` enables every rule as an error.

| Rule                                                                                              | recommended | strict | all   | recommendedV8 | strictV8 |
| :------------------------------------------------------------------------------------------------ | :---------- | :----- | :---- | :------------ | :------- |
| [no-bare-use-watch](rules/no-bare-use-watch.md)                                                   | off         | off    | error | off           | off      |
| [no-bare-watch](rules/no-bare-watch.md)                                                           | off         | warn   | error | off           | warn     |
| [no-conditional-formstate-read](rules/no-conditional-formstate-read.md)                           | off         | warn   | error | off           | warn     |
| [no-conflicting-form-validation](rules/no-conflicting-form-validation.md)                         | error       | error  | error | error         | error    |
| [no-conflicting-value-transforms](rules/no-conflicting-value-transforms.md)                       | error       | error  | error | error         | error    |
| [no-controller-prop-override](rules/no-controller-prop-override.md)                               | off         | off    | error | off           | off      |
| [no-deprecated-devtools-import](rules/no-deprecated-devtools-import.md)                           | off         | off    | error | off           | off      |
| [no-deprecated-watch-callback](rules/no-deprecated-watch-callback.md)                             | warn        | warn   | error | error         | error    |
| [no-deprecated-watch-component-names-prop](rules/no-deprecated-watch-component-names-prop.md)     | off         | off    | error | error         | error    |
| [no-direct-fields-mutation](rules/no-direct-fields-mutation.md)                                   | off         | off    | error | off           | off      |
| [no-discarded-handle-submit](rules/no-discarded-handle-submit.md)                                 | error       | error  | error | error         | error    |
| [no-double-register](rules/no-double-register.md)                                                 | error       | error  | error | error         | error    |
| [no-duplicate-usefieldarray](rules/no-duplicate-usefieldarray.md)                                 | error       | error  | error | error         | error    |
| [no-empty-usefieldarray-action](rules/no-empty-usefieldarray-action.md)                           | error       | error  | error | error         | error    |
| [no-form-methods-object-in-deps](rules/no-form-methods-object-in-deps.md)                         | error       | error  | error | error         | error    |
| [no-form-mutation-during-render](rules/no-form-mutation-during-render.md)                         | off         | off    | error | off           | off      |
| [no-form-provider-methods-prop](rules/no-form-provider-methods-prop.md)                           | off         | off    | error | off           | off      |
| [no-get-values-in-render](rules/no-get-values-in-render.md)                                       | off         | off    | error | off           | off      |
| [no-inline-resolver-schema](rules/no-inline-resolver-schema.md)                                   | off         | off    | error | off           | off      |
| [no-is-valid-with-on-submit](rules/no-is-valid-with-on-submit.md)                                 | off         | off    | error | off           | off      |
| [no-nested-form-provider](rules/no-nested-form-provider.md)                                       | warn        | warn   | error | warn          | warn     |
| [no-register-bracket-syntax](rules/no-register-bracket-syntax.md)                                 | error       | error  | error | error         | error    |
| [no-register-prop-override](rules/no-register-prop-override.md)                                   | off         | off    | error | off           | off      |
| [no-register-rules-with-resolver](rules/no-register-rules-with-resolver.md)                       | off         | off    | error | off           | off      |
| [no-removed-field-array-key-name](rules/no-removed-field-array-key-name.md)                       | off         | off    | error | error         | error    |
| [no-reset-in-submit-handler](rules/no-reset-in-submit-handler.md)                                 | off         | warn   | error | off           | warn     |
| [no-set-value-whole-field-array](rules/no-set-value-whole-field-array.md)                         | off         | off    | error | off           | off      |
| [no-should-unregister-in-field-array](rules/no-should-unregister-in-field-array.md)               | off         | warn   | error | off           | warn     |
| [no-stacked-usefieldarray-actions](rules/no-stacked-usefieldarray-actions.md)                     | off         | warn   | error | off           | warn     |
| [no-unawaited-trigger](rules/no-unawaited-trigger.md)                                             | error       | error  | error | error         | error    |
| [no-undefined-controller-default-value](rules/no-undefined-controller-default-value.md)           | error       | error  | error | error         | error    |
| [no-undefined-controller-on-change](rules/no-undefined-controller-on-change.md)                   | error       | error  | error | error         | error    |
| [no-undefined-set-value](rules/no-undefined-set-value.md)                                         | error       | error  | error | error         | error    |
| [no-unstable-method-in-deps](rules/no-unstable-method-in-deps.md)                                 | off         | off    | error | error         | error    |
| [no-unsubscribed-subscribe](rules/no-unsubscribed-subscribe.md)                                   | error       | error  | error | error         | error    |
| [no-unsupported-controller-rules](rules/no-unsupported-controller-rules.md)                       | error       | error  | error | error         | error    |
| [no-watch-in-event-handler](rules/no-watch-in-event-handler.md)                                   | off         | off    | error | off           | off      |
| [prefer-useformstate-over-formstate-context](rules/prefer-useformstate-over-formstate-context.md) | off         | warn   | error | off           | warn     |
| [usefieldarray-require-field-id-key](rules/usefieldarray-require-field-id-key.md)                 | error       | error  | error | error         | error    |
