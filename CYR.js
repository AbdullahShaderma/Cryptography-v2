let currentMode = 'encrypt';

function setMode(mode) {
    if (mode !== 'encrypt' && mode !== 'decrypt') return;

    currentMode = mode;

    const encryptButton = document.getElementById('mode-encrypt');
    const decryptButton = document.getElementById('mode-decrypt');
    const processLabel = document.getElementById('processLabel');

    encryptButton.classList.toggle('active', mode === 'encrypt');
    decryptButton.classList.toggle('active', mode === 'decrypt');

    encryptButton.setAttribute('aria-pressed', String(mode === 'encrypt'));
    decryptButton.setAttribute('aria-pressed', String(mode === 'decrypt'));

    processLabel.textContent = mode === 'encrypt'
        ? 'تنفيذ التشفير'
        : 'تنفيذ فك التشفير';
}

document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('mode-encrypt').addEventListener('click', () => setMode('encrypt'));
    document.getElementById('mode-decrypt').addEventListener('click', () => setMode('decrypt'));
    setMode('encrypt');
});

const EXPLANATIONS = {
    caesar: {
        en: "<strong>Caesar Cipher:</strong> A classical substitution technique where each letter in the plaintext is shifted a fixed number of positions down the alphabet.",
        ar: "<strong>شفرة قيصر:</strong> تقنية استبدال كلاسيكية يتم فيها إزاحة كل حرف في النص الأصلي بعدد ثابت من المواضع في الأبجدية."
    },
    mono: {
        en: "<strong>Monoalphabetic Substitution:</strong> Replaces each plaintext character with a corresponding ciphertext character based on a fixed mixed alphabet mapping.",
        ar: "<strong>التبديل الأحادي:</strong> يستبدل كل حرف في النص الأصلي بحرف مشفر مقابل بناءً على جدول تبديل ثابت."
    },
    vigenere: {
        en: "<strong>Vigenère Cipher:</strong> A method of encrypting alphabetic text by using a series of interwoven Caesar ciphers based on the letters of a keyword.",
        ar: "<strong>شفرة فيجنير:</strong> طريقة لتشفير النص الأبجدي باستخدام سلسلة من شفرات قيصر المتداخلة بناءً على حروف كلمة مفتاحية."
    },
    railfence: {
        en: "<strong>Rail Fence Cipher:</strong> A form of transposition cipher where the plaintext is written downwards and diagonally on successive 'rails' of an imaginary fence, then read off in rows.",
        ar: "<strong>شفرة السكة الحديدية:</strong> شكل من أشكال تشفير النقل حيث يُكتب النص الأصلي قطرياً على مسارات متتالية لسياج وهمي، ثم يُقرأ صفاً تلو الآخر."
    },
    rsa: {
        en: "<strong>RSA:</strong> An asymmetric cryptographic algorithm that uses a public key (encrypt) and a private key (decrypt), relying on the mathematical difficulty of factoring huge prime numbers.",
        ar: "<strong>RSA:</strong> خوارزمية تشفير غير متماثل تستخدم مفتاحاً عاماً (للتشفير) ومفتاحاً خاصاً (لفك التشفير)، معتمدة على الصعوبة الرياضية لتحليل الأعداد الأولية الضخمة."
    },
    aes: {
        en: "<strong>AES:</strong> An advanced symmetric block cipher established by NIST. It operates on fixed-size blocks (128-bit) using keys of 128, 192, or 256 bits through multiple transformation rounds.",
        ar: "<strong>AES:</strong> تشفير كتل متماثل متقدم معتمد عالمياً. يعمل على كتل بحجم ثابت (128 بت) باستخدام مفاتيح بحجم 128 أو 192 أو 256 بت عبر جولات تحويل متعددة."
    },
    shad: {
        en: "<strong>SHAD Cipher:</strong> A custom stream cipher created for this platform. It derives separate encryption and authentication keys from your passphrase, uses a random nonce, and protects data with an integrity tag.",
        ar: "<strong>شفرة SHAD:</strong> خوارزمية تدفق مخصصة لهذه المنصة تحمل اسمك. تستخرج مفاتيح منفصلة للتشفير والتحقق من كلمة المرور، وتستخدم قيمة عشوائية لكل عملية وترفق بصمة سلامة للنص."
    }
};

function toggleKeyInput() {
    const isChecked = document.getElementById('keyToggle').checked;
    document.getElementById('keyGroup').style.display = isChecked ? 'flex' : 'none';
}

function showHelp(algoId) {
    const data = EXPLANATIONS[algoId];
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    if (data) {
        modalTitle.textContent = algoId.toUpperCase() + " Explanation";
        modalBody.innerHTML = `
            <div class="en-text">${data.en}</div>
            <div class="ar-text">${data.ar}</div>
        `;
        document.getElementById('helpModal').style.display = 'flex';
    }
}

function closeHelp() {
    document.getElementById('helpModal').style.display = 'none';
}

window.onclick = function(event) {
    const modal = document.getElementById('helpModal');
    if (event.target == modal) {
        closeHelp();
    }
};

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeHelp();
    }
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        process();
    }
});

function updateCharCount() {
    const length = Array.from(document.getElementById('inputText').value).length;
    document.getElementById('charCount').textContent = `${length} حرف`;
}

function selectAllAlgorithms(selected) {
    document.querySelectorAll('.algo-check').forEach(input => {
        input.checked = selected;
    });
}

function clearWorkspace() {
    document.getElementById('inputText').value = '';
    document.getElementById('keyInput').value = '';
    document.getElementById('resultsArea').innerHTML = '';
    updateCharCount();
    document.getElementById('inputText').focus();
}

async function process() {
    const processButton = document.getElementById('processButton');
    const processLabel = document.getElementById('processLabel');
    const text = document.getElementById('inputText').value;
    const isDecrypt = currentMode === 'decrypt';
    const hasKey = document.getElementById('keyToggle').checked;
    const userKey = document.getElementById('keyInput').value.trim();

    if (!text.trim()) {
        alert('يرجى إدخال النص أولاً');
        return;
    }

    const selectedAlgos = Array.from(document.querySelectorAll('.algo-check:checked')).map(el => el.value);

    if (selectedAlgos.length === 0) {
        alert('يرجى اختيار خوارزمية واحدة على الأقل');
        return;
    }

    processButton.disabled = true;
    processLabel.textContent = 'جارٍ المعالجة...';
    const resultsArea = document.getElementById('resultsArea');
    resultsArea.innerHTML = '';

    for (const algo of selectedAlgos) {
        let result = '';

        switch (algo) {
            case 'caesar':
                if (hasKey && userKey) {
                    const shift = parseInt(userKey, 10) || 0;
                    result = caesarShift(text, isDecrypt ? -shift : shift);
                } else if (!hasKey && isDecrypt) {
                    let bruteRes = [];
                    for (let k = 1; k < 26; k++) {
                        bruteRes.push(`مفتاح ${k}: ${caesarShift(text, -k)}`);
                    }
                    result = bruteRes.join('\n');
                } else {
                    result = caesarShift(text, 3);
                }
                break;

            case 'mono': {
                const monoKey = (hasKey && userKey) ? userKey : "qwertyuiopasdfghjklzxcvbnm";
                result = monoSubstitution(text, isDecrypt, monoKey);
                break;
            }

            case 'vigenere': {
                const vigKey = (hasKey && userKey) ? userKey : "defaultkey";
                result = vigenereCipher(text, isDecrypt, vigKey);
                break;
            }

            case 'railfence':
                result = isDecrypt ? railFenceDecrypt(text, 2) : railFence(text, 2);
                break;

            case 'rsa':
                result = rsaProcess(text, isDecrypt);
                break;

            case 'aes': {
                const pass = (hasKey && userKey) ? userKey : "defaultSecret";
                result = await aesProcess(text, isDecrypt, pass);
                break;
            }
            case 'shad': {
                const shadPass = (hasKey && userKey) ? userKey : "SHAD-Secret";
                result = await shadProcess(text, isDecrypt, shadPass);
                break;
            }
        }

        appendResult(algo.toUpperCase(), result);
    }

    processButton.disabled = false;
    processLabel.textContent = currentMode === 'encrypt' ? 'تنفيذ التشفير' : 'تنفيذ فك التشفير';
}

function caesarShift(str, shift) {
    const normalizedShift = ((shift % 26) + 26) % 26;
    return str.replace(/[a-zA-Z]/g, function(char) {
        const base = char <= 'Z' ? 65 : 97;
        return String.fromCharCode(((char.charCodeAt(0) - base + normalizedShift) % 26) + base);
    });
}

function monoSubstitution(str, isDecrypt, key) {
    const alphabet = "abcdefghijklmnopqrstuvwxyz";
    const map = new Map();
    for (let i = 0; i < 26; i++) {
        const kChar = (key[i] || alphabet[i]).toLowerCase();
        if (!isDecrypt) {
            map.set(alphabet[i], kChar);
            map.set(alphabet[i].toUpperCase(), kChar.toUpperCase());
        } else {
            map.set(kChar, alphabet[i]);
            map.set(kChar.toUpperCase(), alphabet[i].toUpperCase());
        }
    }
    return str.split('').map(c => map.get(c) || c).join('');
}

function vigenereCipher(str, isDecrypt, key) {
    key = key.toLowerCase().replace(/[^a-z]/g, '') || 'a';
    let output = '';
    let keyIdx = 0;
    for (let i = 0; i < str.length; i++) {
        const c = str[i];
        if (/[a-zA-Z]/.test(c)) {
            const base = c <= 'Z' ? 65 : 97;
            const shift = key.charCodeAt(keyIdx % key.length) - 97;
            const direction = isDecrypt ? -shift : shift;
            output += String.fromCharCode(((c.charCodeAt(0) - base + direction + 26) % 26) + base);
            keyIdx++;
        } else {
            output += c;
        }
    }
    return output;
}

function railFence(str, rails) {
    if (rails <= 1) return str;
    let fence = Array.from({ length: rails }, () => []);
    let rail = 0;
    let dir = 1;
    for (let char of Array.from(str)) {
        fence[rail].push(char);
        rail += dir;
        if (rail === rails - 1 || rail === 0) dir = -dir;
    }
    return fence.flat().join('');
}

function railFenceDecrypt(ciphertext, rails) {
    if (rails <= 1) return ciphertext;
    const chars = Array.from(ciphertext);
    let fence = Array.from({ length: rails }, () => Array(chars.length).fill(null));
    let rail = 0;
    let dir = 1;
    
    for (let i = 0; i < chars.length; i++) {
        fence[rail][i] = '*';
        rail += dir;
        if (rail === rails - 1 || rail === 0) dir = -dir;
    }
    
    let index = 0;
    for (let r = 0; r < rails; r++) {
        for (let c = 0; c < chars.length; c++) {
            if (fence[r][c] === '*' && index < chars.length) {
                fence[r][c] = chars[index++];
            }
        }
    }
    
    let result = [];
    rail = 0;
    dir = 1;
    for (let i = 0; i < chars.length; i++) {
        result.push(fence[rail][i]);
        rail += dir;
        if (rail === rails - 1 || rail === 0) dir = -dir;
    }
    return result.join('');
}

function modPow(base, exp, mod) {
    let res = 1n;
    base = BigInt(base) % BigInt(mod);
    exp = BigInt(exp);
    while (exp > 0n) {
        if (exp % 2n === 1n) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1n;
    }
    return res;
}

const RSA_N = 3233n;
const RSA_E = 17n;
const RSA_D = 2753n;

function rsaProcess(str, isDecrypt) {
    if (!isDecrypt) {
        const bytes = new TextEncoder().encode(str);
        return Array.from(bytes).map(byte => {
            return modPow(byte, RSA_E, RSA_N).toString();
        }).join(' ');
    } else {
        try {
            const bytes = str.trim().split(/\s+/).map(num => {
                return Number(modPow(BigInt(num), RSA_D, RSA_N));
            });
            return new TextDecoder().decode(new Uint8Array(bytes));
        } catch {
            return "خطأ: تأكد من إدخال قيم رقمية صحيحة مفصولة بمسافات.";
        }
    }
}

async function aesProcess(str, isDecrypt, passphrase) {
    try {
        const enc = new TextEncoder();
        const dec = new TextDecoder();
        
        const keyMaterial = await crypto.subtle.digest('SHA-256', enc.encode(passphrase));
        const key = await crypto.subtle.importKey(
            'raw', keyMaterial, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']
        );

        if (!isDecrypt) {
            const iv = crypto.getRandomValues(new Uint8Array(12));
            const encrypted = await crypto.subtle.encrypt(
                { name: 'AES-GCM', iv }, key, enc.encode(str)
            );
            const combined = new Uint8Array(iv.length + encrypted.byteLength);
            combined.set(iv);
            combined.set(new Uint8Array(encrypted), iv.length);
            return btoa(String.fromCharCode(...combined));
        } else {
            const raw = Uint8Array.from(atob(str), c => c.charCodeAt(0));
            const iv = raw.slice(0, 12);
            const data = raw.slice(12);
            const decrypted = await crypto.subtle.decrypt(
                { name: 'AES-GCM', iv }, key, data
            );
            return dec.decode(decrypted);
        }
    } catch (e) {
        return isDecrypt ? "فشل فك التشفير: تأكد من المفتاح والنص المشفر." : "حدث خطأ أثناء التشفير.";
    }
}

function shadToBase64(bytes) {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
}

function shadFromBase64(value) {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

async function shadDeriveKey(passphrase, purpose) {
    const enc = new TextEncoder();
    const seed = await crypto.subtle.digest(
        'SHA-256',
        enc.encode(`SHAD|${purpose}|${passphrase}`)
    );
    return crypto.subtle.importKey(
        'raw',
        seed,
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify']
    );
}

async function shadStream(key, nonce, length) {
    const stream = new Uint8Array(length);
    const enc = new TextEncoder();
    let offset = 0;
    let counter = 0;

    while (offset < length) {
        const counterBytes = new Uint8Array(4);
        new DataView(counterBytes.buffer).setUint32(0, counter);
        const block = new Uint8Array(await crypto.subtle.sign(
            'HMAC',
            key,
            new Uint8Array([...enc.encode('SHAD-STREAM'), ...nonce, ...counterBytes])
        ));
        const blockSize = Math.min(block.length, length - offset);
        stream.set(block.subarray(0, blockSize), offset);
        offset += blockSize;
        counter++;
    }
    return stream;
}

async function shadMac(macKey, nonce, ciphertext) {
    const enc = new TextEncoder();
    const data = new Uint8Array([
        ...enc.encode('SHAD1'),
        ...nonce,
        ...ciphertext
    ]);
    const tag = new Uint8Array(await crypto.subtle.sign('HMAC', macKey, data));
    return tag.slice(0, 16);
}

async function shadProcess(str, isDecrypt, passphrase) {
    try {
        const enc = new TextEncoder();
        const dec = new TextDecoder();
        const cipherKey = await shadDeriveKey(passphrase, 'cipher');
        const macKey = await shadDeriveKey(passphrase, 'auth');

        if (!isDecrypt) {
            const nonce = crypto.getRandomValues(new Uint8Array(16));
            const plaintext = enc.encode(str);
            const stream = await shadStream(cipherKey, nonce, plaintext.length);
            const ciphertext = new Uint8Array(plaintext.length);
            for (let i = 0; i < plaintext.length; i++) {
                ciphertext[i] = plaintext[i] ^ stream[i];
            }
            const tag = await shadMac(macKey, nonce, ciphertext);
            const packet = new Uint8Array(16 + ciphertext.length + tag.length);
            packet.set(nonce);
            packet.set(ciphertext, 16);
            packet.set(tag, 16 + ciphertext.length);
            return `SHAD1.${shadToBase64(packet)}`;
        }

        if (!str.startsWith('SHAD1.')) {
            return "خطأ SHAD: النص ليس بتنسيق SHAD1 صالح.";
        }

        const packet = shadFromBase64(str.slice(6));
        if (packet.length < 32) {
            return "خطأ SHAD: البيانات المشفرة ناقصة.";
        }

        const nonce = packet.slice(0, 16);
        const ciphertext = packet.slice(16, packet.length - 16);
        const receivedTag = packet.slice(packet.length - 16);
        const expectedTag = await shadMac(macKey, nonce, ciphertext);

        let valid = true;
        for (let i = 0; i < 16; i++) {
            if (receivedTag[i] !== expectedTag[i]) valid = false;
        }
        if (!valid) {
            return "فشل SHAD: المفتاح غير صحيح أو تم تغيير النص المشفر.";
        }

        const stream = await shadStream(cipherKey, nonce, ciphertext.length);
        const plaintext = new Uint8Array(ciphertext.length);
        for (let i = 0; i < ciphertext.length; i++) {
            plaintext[i] = ciphertext[i] ^ stream[i];
        }
        return dec.decode(plaintext);
    } catch (error) {
        return isDecrypt
            ? "فشل فك تشفير SHAD: تأكد من المفتاح وصيغة SHAD1."
            : "حدث خطأ أثناء تشفير SHAD.";
    }
}

function appendResult(algoName, content) {
    const area = document.getElementById('resultsArea');
    const card = document.createElement('div');
    card.className = 'result-card';

    const header = document.createElement('div');
    header.className = 'result-header';

    const heading = document.createElement('h3');
    heading.textContent = algoName;

    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'copy-button';
    copyButton.textContent = 'نسخ';
    copyButton.onclick = function() {
        copyText(content, copyButton);
    };

    const paragraph = document.createElement('p');
    paragraph.textContent = content;

    header.appendChild(heading);
    header.appendChild(copyButton);
    card.appendChild(header);
    card.appendChild(paragraph);
    area.appendChild(card);
}

async function copyText(text, button) {
    try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'تم النسخ';
    } catch (error) {
        const fallback = document.createElement('textarea');
        fallback.value = text;
        document.body.appendChild(fallback);
        fallback.select();
        document.execCommand('copy');
        fallback.remove();
        button.textContent = 'تم النسخ';
    }
    setTimeout(() => {
        button.textContent = 'نسخ';
    }, 1400);
}