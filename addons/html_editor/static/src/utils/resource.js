export const resourceSequenceSymbol = Symbol("resourceSequence");

/**
 * @template T
 * @typedef {Object} ResourceWithSequence
 * @property {T} object
 */

/**
 * @template T
 * @param {number} sequenceNumber
 * @param {T} object
 * @returns {ResourceWithSequence<T>}
 */
export function withSequence(sequenceNumber, object) {
    if (typeof sequenceNumber !== "number") {
        throw new Error(
            `sequenceNumber must be a number. Got ${sequenceNumber} (${typeof sequenceNumber}).`
        );
    }
    return {
        [resourceSequenceSymbol]: sequenceNumber,
        object,
    };
}

const RESOURCE_FUNCTIONS = {
    trigger: ["on", "handlers"],
    triggerAsync: ["on", "sequential_async_handlers"],
    delegateTo: ["", "overrides"],
    processThrough: ["", "processors"],
    checkPredicates: ["", "predicates"],
};
const MANAGED_FUNCTIONS = Object.keys(RESOURCE_FUNCTIONS);
const MANAGED_SUFFIXES = Object.values(RESOURCE_FUNCTIONS).map((v) => v[1]);
/**
 * Log a message in the console if naming conventions for resource functions
 * aren't being respected.
 *
 * @param {string} functionName
 * @param {string} resourceId
 */
export function enforceNamingConventions(functionName, resourceId) {
    if (MANAGED_FUNCTIONS.includes(functionName) || functionName === "getResource") {
        const warn = (message) =>
            console.trace(
                `%c[EDITOR]%c Warning: ${message}%c\nRegarding:${functionName}("${resourceId}")`,
                "color: red;",
                "color: default;",
                "color: grey;"
            );
        const idParts = resourceId.split("_");
        const prefix = idParts.at(0);
        const suffix = resourceId.endsWith("_sequential_async_handlers")
            ? "sequential_async_handlers"
            : idParts.at(-1);

        if (functionName === "getResource" && MANAGED_SUFFIXES.includes(suffix)) {
            const targetFunction = Object.entries(RESOURCE_FUNCTIONS).find(
                (entry) => entry[1][1] === suffix
            )[0];
            warn(`resources of type "${suffix}" should use editor.${targetFunction}`);
        } else if (MANAGED_FUNCTIONS.includes(functionName)) {
            const [expectedPrefix, expectedSuffix] = RESOURCE_FUNCTIONS[functionName];
            const isPrefixOk = !expectedPrefix || prefix === expectedPrefix;
            const isSuffixOk =
                (!expectedSuffix || suffix === expectedSuffix) &&
                !resourceId.endsWith("async_predicates"); // not handled
            if (!isPrefixOk || !isSuffixOk) {
                let message = `resources called with ${functionName} should `;
                if (!isPrefixOk) {
                    message += `start with "${expectedPrefix}_"${isSuffixOk ? "." : " and "}`;
                }
                if (!isSuffixOk) {
                    message += `end with "_${expectedSuffix}".`;
                }
                warn(message);
            }
        }
    }
}
