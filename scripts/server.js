import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve, sep, extname} from 'node:path'

const root = resolve(process.argv[2] === 'dist' ? 'dist' : 'web')
const port = Number(process.env.PORT || 5173)
const mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.jpeg':'image/jpeg'}

createServer(async (req,res) => {
  try {
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const file = resolve(root, path === '/' ? 'index.html' : '.' + path)
    if (!file.startsWith(root + sep)) throw Error()
    const contents = await readFile(file)
    res.writeHead(200, {'Content-Type':mime[extname(file)] || 'application/octet-stream','Cache-Control':'no-store'})
    res.end(contents)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
