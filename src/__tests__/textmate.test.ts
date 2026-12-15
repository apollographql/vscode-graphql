type Rule = {
  include?: string;
  patterns?: Rule[];
};

type Grammar = Rule & {
  scopeName: string;
  repository: Record<string, Rule>;
};

it("resolves GraphQL and Connector includes and reaches every repository rule", () => {
  const grammars: Grammar[] = [
    require("../../syntaxes/graphql.json"),
    require("../../syntaxes/graphql.connectors.json"),
    require("../../syntaxes/connectors.mapping.json"),
  ];
  const visited = new Set<Rule>();

  function visit(grammar: Grammar, rule: Rule) {
    if (visited.has(rule)) return;
    visited.add(rule);

    for (const pattern of rule.patterns ?? []) {
      visit(grammar, pattern);
    }

    // Connector patterns also reference rules in the other grammars by scope.
    if (rule.include?.includes("#")) {
      const [scope, name] = rule.include.split("#");
      const owner = scope
        ? grammars.find((candidate) => candidate.scopeName === scope)
        : grammar;
      const target = owner?.repository[name];
      if (!owner || !target) {
        throw new Error(`Unresolved ${rule.include} in ${grammar.scopeName}`);
      }
      visit(owner, target);
    }
  }

  for (const grammar of grammars) visit(grammar, grammar);
  for (const grammar of grammars) {
    const unused = Object.keys(grammar.repository).filter(
      (name) => !visited.has(grammar.repository[name]),
    );
    expect(unused).toEqual([]);
  }
});
