import {randomBytes,createHash} from 'node:crypto'
import {appendFileSync,readFileSync} from 'node:fs'

const env = new URL('../.env.local', import.meta.url)
const data = readFileSync(env,'utf8')
const previous = data.match(/^REGISTRATION_KEY=(.+)$/m)?.[1]?.trim()
const key = previous || randomBytes(32).toString('hex')
if (!previous) appendFileSync(env,'\nREGISTRATION_KEY='+key+'\n',{mode:0o600})
const hash = createHash('sha256').update(key).digest('hex')
console.log("insert into petal_private.registration(digest) values ('"+hash+"') on conflict do nothing;")
