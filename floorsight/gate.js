(() => {
  const f = document.getElementById("f"), p = document.getElementById("p"), b = document.getElementById("b"), msg = document.getElementById("msg");
  let saved = null; try { saved = sessionStorage.getItem("demo-pass"); } catch { }
  const file = fetch("demo.bin").then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }); file.catch(() => { });
  async function open(text) {
    const pass = text.toLowerCase().replace(/[^a-z]/g, ""); // capitals, spaces and dashes do not matter
    let data; try { data = await file; } catch { throw new Error("The demo did not download. Check your internet and refresh the page."); }
    if (!self.crypto?.subtle || !self.DecompressionStream) throw new Error("This browser is too old to open the demo. Please update it, or try another one.");
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: data.slice(0, 16), iterations: 600000 }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    let zipped; try { zipped = await crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(16, 28) }, key, data.slice(28)); } catch { throw new Error("That password is not right. Check it and try again."); }
    const html = await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    try { sessionStorage.setItem("demo-pass", pass); } catch { } // so a refresh does not ask again; forgotten when the tab closes
    document.open(); document.write(html); document.close();
  }
  async function go(text, quiet) {
    b.disabled = true; b.textContent = "Opening"; msg.textContent = "";
    try { await open(text); } catch (e) { b.disabled = false; b.textContent = "Open the demo"; if (quiet) { try { sessionStorage.removeItem("demo-pass"); } catch { } } else { msg.textContent = e.message; p.select(); } }
  }
  f.onsubmit = e => { e.preventDefault(); go(p.value); };
  if (saved) go(saved, true);
})();
