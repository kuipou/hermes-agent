import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { root } from './environment.mjs'
const require = createRequire(path.join(root, 'package.json'))
const ts = require('typescript')
const filename = path.join(root, 'apps/shared/src/gateway-contract.generated.ts')
const text = fs.readFileSync(filename, 'utf8')
const source = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true)
const wanted = new Set(['PetInfoResult','WakeStatusResult','ProjectsPayload','ProjectsTreeResult','McpServersStatusResult','CommandsCatalogResult','ProfilesListResult','SessionActiveListResult','OnboardingRunStateResult','DisplayLease','I18nLanguagesResult','FreeTierStatusResult','ProfilesDescribeResult'])
for (const node of source.statements) {
  if (node.name && wanted.has(node.name.text)) console.log(node.getText(source))
}
