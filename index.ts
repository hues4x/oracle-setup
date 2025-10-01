import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { ethers } from "npm:ethers"

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)
const provider = new ethers.JsonRpcProvider(Deno.env.get('ALCHEMY_URL')!)
const wallet = new ethers.Wallet(Deno.env.get('ORACLE_PRIVATE_KEY')!, provider)

// Placeholder ABI (replace with full Switchbox ABI from contract)
const switchboxABI = [
  "function ping()",
  "function lastPingTimestamp() view returns (uint256)",
  // Add full ABI from Remix output here
]

serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}))
    if (body.event && body.event.activity) {
      for (const event of body.event.activity) {
        const fromAddress = event.fromAddress.toLowerCase()
        const { data: owners } = await supabase
          .from('switchboxes')
          .select('owner_address')
          .distinct()
        const ownerAddresses = owners.map(o => o.owner_address.toLowerCase())

        if (ownerAddresses.includes(fromAddress)) {
          const { data: switchboxes } = await supabase
            .from('switchboxes')
            .select('*')
            .eq('owner_address', fromAddress)
          const currentTime = Math.floor(Date.now() / 1000)
          const minInterval = 24 * 60 * 60 // 24 hours in seconds for CABP cap

          for (const sb of switchboxes) {
            const switchbox = new ethers.Contract(sb.contract_address, switchboxABI, wallet)
            const lastPing = await switchbox.lastPingTimestamp()
            if (currentTime - lastPing >= minInterval) {
              try {
                const tx = await switchbox.ping({ gasLimit: 100000 })
                await tx.wait()
                await supabase.from('switchboxes').update({ last_ping: currentTime })
                  .eq('contract_address', sb.contract_address)
                console.log(`CABP Pinged ${sb.contract_address} at ${new Date(currentTime * 1000).toISOString()}`)
              } catch (err) {
                console.error(`CABP Ping failed for ${sb.contract_address}:`, err)
              }
            } else {
              console.log(`CABP Skipped ping for ${sb.contract_address} - within 24h`)
            }
          }
        } else {
          console.log(`Ignored activity from ${fromAddress} - not a registered owner`)
        }
      }
    }
    return new Response('Done!', { status: 200 })
  } catch (error) {
    console.error('Webhook error:', error)
    return new Response('Error occurred, but continuing', { status: 200 })
  }
})