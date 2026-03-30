import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

const tenantsDir = path.resolve(__dirname, 'src/config/tenants')

function adminApiPlugin() {
  return {
    name: 'admin-api',
    configureServer(server: import('vite').ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/admin/tenants')) return next()

        const slugMatch = req.url.match(/^\/api\/admin\/tenants\/([^/]+)$/)

        // GET /api/admin/tenants — list all tenants
        if (req.method === 'GET' && req.url === '/api/admin/tenants') {
          const files = fs.readdirSync(tenantsDir).filter(f => f.endsWith('.json'))
          const tenants = files.map(f => {
            const data = JSON.parse(fs.readFileSync(path.join(tenantsDir, f), 'utf-8'))
            return { slug: data.slug, companyName: data.companyName, primaryColor: data.theme?.primaryColor }
          })
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(tenants))
          return
        }

        // GET /api/admin/tenants/:slug — get tenant config
        if (req.method === 'GET' && slugMatch) {
          const file = path.join(tenantsDir, `${slugMatch[1]}.json`)
          if (!fs.existsSync(file)) {
            res.statusCode = 404
            res.end(JSON.stringify({ error: 'Tenant not found' }))
            return
          }
          res.setHeader('Content-Type', 'application/json')
          res.end(fs.readFileSync(file, 'utf-8'))
          return
        }

        // PUT /api/admin/tenants/:slug — update tenant config
        if (req.method === 'PUT' && slugMatch) {
          const chunks: Buffer[] = []
          req.on('data', (chunk: Buffer) => chunks.push(chunk))
          req.on('end', () => {
            try {
              const body = JSON.parse(Buffer.concat(chunks).toString())
              const file = path.join(tenantsDir, `${slugMatch[1]}.json`)
              fs.writeFileSync(file, JSON.stringify(body, null, 2) + '\n')
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ success: true }))
            } catch (err) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Invalid JSON' }))
            }
          })
          return
        }

        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [adminApiPlugin(), react(), tailwindcss()],
  base: '/',
})
