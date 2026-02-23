
        const { useState, useRef, useEffect } = React;

        const App = () => {
            // -- 繧ｨ繝・ぅ繧ｿ邉ｻ State --
            const [bgImage, setBgImage] = useState(null);
            const [scale, setScale] = useState(1);
            const [elements, setElements] = useState([]); // 逕ｻ蜒冗ｭ峨・繝ｬ繧､繝､繝ｼ繝ｪ繧ｹ繝・{id, type: 'image', src, x, y, width, height, zIndex}
            const [selectedId, setSelectedId] = useState('text-layer'); // 'text-layer' or element.id
            const [dragInfo, setDragInfo] = useState(null);

            // -- 繝代メ繝ｳ繧ｳ譁・ｭ礼ｳｻ State (Layer: 'text-layer') --
            const [text, setText] = useState('逾槫ｼ輔″');
            const [textPos, setTextPos] = useState({ x: 640, y: 360 }); // Canvas荳ｭ螟ｮ(1280x720)
            const [fontSize, setFontSize] = useState(160);
            const [fontFamily, setFontFamily] = useState('Rampart One');
            const [innerColor, setInnerColor] = useState('diamond');
            const [w1, setW1] = useState(0.05);
            const [c1, setC1] = useState('#ffffff');
            const [w2, setW2] = useState(0.20);
            const [c2, setC2] = useState('#332200');
            const [w3, setW3] = useState(0.38);
            const [c3, setC3] = useState('#ffd700');
            const [glowColor, setGlowColor] = useState('#ffff00');
            const [glowIntensity, setGlowIntensity] = useState(10);
            const [activePreset, setActivePreset] = useState('逾槫ｼ輔″');

            const workspaceRef = useRef(null);
            const canvasRef = useRef(null);
            const fileInputBg = useRef(null);
            const fileInputItem = useRef(null);

            // 繝ｪ繧ｵ繧､繧ｺ譎ゅ↓繧ｭ繝｣繝ｳ繝舌せ繧堤判髱｢縺ｫ蜿弱ａ繧・
            useEffect(() => {
                const handleResize = () => {
                    if (workspaceRef.current && canvasRef.current) {
                        const wsWidth = workspaceRef.current.clientWidth - 40; // padding蛻・
                        const wsHeight = workspaceRef.current.clientHeight - 40;
                        const scaleW = wsWidth / 1280;
                        const scaleH = wsHeight / 720;
                        setScale(Math.min(scaleW, scaleH, 1)); // max 1 (100%)
                    }
                };
                window.addEventListener('resize', handleResize);
                setTimeout(handleResize, 100);
                return () => window.removeEventListener('resize', handleResize);
            }, []);

            // -- 繝峨Λ繝・げ蜃ｦ逅・--
            const handleMouseDown = (e, id) => {
                e.stopPropagation();
                setSelectedId(id);
                // React縺ｮ蜷域・繧､繝吶Φ繝医°繧峨ロ繧､繝・ぅ繝悶・蠎ｧ讓吶ｒ蜿門ｾ励☆繧九◆繧√↓clientX/Y繧剃ｽｿ逕ｨ縺励ヾcale繧定・・
                const startX = e.clientX || (e.touches && e.touches[0].clientX);
                const startY = e.clientY || (e.touches && e.touches[0].clientY);

                let initialPos = { x: 0, y: 0 };
                if (id === 'text-layer') {
                    initialPos = textPos;
                } else {
                    const el = elements.find(el => el.id === id);
                    if (el) initialPos = { x: el.x, y: el.y };
                }

                setDragInfo({ id, startX, startY, initialX: initialPos.x, initialY: initialPos.y });
            };

            const handleMouseMove = (e) => {
                if (!dragInfo) return;
                const clientX = e.clientX || (e.touches && e.touches[0].clientX);
                const clientY = e.clientY || (e.touches && e.touches[0].clientY);

                // Canvas縺ｮScale繧定・・縺励※遘ｻ蜍暮㍼繧定ｨ育ｮ・
                const dx = (clientX - dragInfo.startX) / scale;
                const dy = (clientY - dragInfo.startY) / scale;

                const newX = dragInfo.initialX + dx;
                const newY = dragInfo.initialY + dy;

                if (dragInfo.id === 'text-layer') {
                    setTextPos({ x: newX, y: newY });
                } else {
                    setElements(elements.map(el => el.id === dragInfo.id ? { ...el, x: newX, y: newY } : el));
                }
            };

            const handleMouseUp = () => setDragInfo(null);

            // -- 繝輔ぃ繧､繝ｫ隱ｭ縺ｿ霎ｼ縺ｿ --
            const bgUpload = (e) => {
                const file = e.target.files[0];
                if (file) setBgImage(URL.createObjectURL(file));
                e.target.value = ''; // reset
            };

            const itemUpload = (e) => {
                const files = e.target.files;
                if (!files.length) return;
                const newElements = Array.from(files).map((file, i) => {
                    return new Promise((resolve) => {
                        const url = URL.createObjectURL(file);
                        const img = new Image();
                        img.onload = () => {
                            // 逕ｻ髱｢縺ｫ蜿弱∪繧九ｈ縺・↓蛻晄悄繧ｵ繧､繧ｺ繧定ｪｿ謨ｴ
                            let width = img.width;
                            let height = img.height;
                            if (width > 600) { height = height * (600 / width); width = 600; }
                            resolve({
                                id: `img-${Date.now()}-${i}`, type: 'image', src: url,
                                x: 1280 / 2 - width / 2, y: 720 / 2 - height / 2, // 荳ｭ螟ｮ驟咲ｽｮ
                                width, height, zIndex: elements.length + i + 1
                            });
                        };
                        img.src = url;
                    });
                });

                Promise.all(newElements).then(results => {
                    setElements([...elements, ...results]);
                    setSelectedId(results[results.length - 1].id);
                });
                e.target.value = ''; // reset
            };

            // 隕∫ｴ繧ｵ繧､繧ｺ縺ｮ螟画峩
            const handleItemSizeChange = (id, ratio) => {
                setElements(elements.map(el => el.id === id ? { ...el, width: el.width * ratio, height: el.height * ratio } : el));
            };

            // 隕∫ｴ縺ｮ蜑企勁
            const deleteElement = (id) => {
                setElements(elements.filter(el => el.id !== id));
                if (selectedId === id) setSelectedId('text-layer');
            };

            // 逕ｻ蜒上・Z鬆・ｺ上ｒ蜑阪↓縺吶ｋ
            const bringForward = (id) => {
                const target = elements.find(el => el.id === id);
                if (!target) return;
                const others = elements.filter(el => el.id !== id);
                setElements([...others, { ...target, zIndex: Math.max(...elements.map(e => e.zIndex), 0) + 1 }]);
            };

            // -- 繝励Μ繧ｻ繝・ヨ繝ｻ繝・じ繧､繝ｳ --
            const fonts = [
                { name: 'Potta One', label: '雎ｪ蠢ｫ繝昴ャ繝・ }, { name: 'Kaisei Tokumin', label: '鬮倡ｴ壽・譛・ }, { name: 'Yuji Syuku', label: '譛ｬ譬ｼ遲・枚蟄・ },
                { name: 'Reggae One', label: '霄榊虚繝・じ繧､繝ｳ' }, { name: 'Zen Kaku Gothic New', label: '讌ｵ螟ｪ繧ｴ繧ｷ繝・け' }, { name: 'Stick', label: '驪ｭ蛻ｩ繝ｻ霑第悴譚･' },
                { name: 'Kiwi Maru', label: '螟ｪ荳ｸ繧ｴ繧ｷ繝・け' }, { name: 'Noto Sans JP', label: '讓呎ｺ悶・讌ｵ螟ｪ' }, { name: 'Dela Gothic One', label: '遲・・繧ｴ繧ｷ繝・け' },
                { name: 'Rampart One', label: '遶倶ｽ鍋ｸ∝叙繧・ }, { name: 'RocknRoll One', label: '繝ｭ繝・け繝ｻ霄榊虚' }
            ];

            const presets = [
                { id: '逾槫ｼ輔″', sub: '繝繧､繝､驥醍ｸ・, cat: '繧ｪ繝ｪ繝代・繧ｹ繝ｭ繝・ヨ迚ｹ蛹・, config: { text: '逾槫ｼ輔″', inner: 'diamond', c1: '#ffffff', c2: '#332200', c3: '#ffd700', glow: '#ffff00', w1: 0.05, w2: 0.20, w3: 0.38, f: 'Rampart One' } },
                { id: '辷・い繝・, sub: '辷・ｎ迚ｹ蛹・, cat: '繧ｪ繝ｪ繝代・繧ｹ繝ｭ繝・ヨ迚ｹ蛹・, config: { text: '辷・い繝・, inner: 'flame', c1: '#ffff00', c2: '#000000', c3: '#ff0000', glow: '#ff0000', w1: 0.05, w2: 0.25, w3: 0.42, f: 'Potta One' } },
                { id: '縺ｶ縺｣螢翫ｌ', sub: '逡ｰ蟶ｸ繝阪が繝ｳ', cat: '繧ｪ繝ｪ繝代・繧ｹ繝ｭ繝・ヨ迚ｹ蛹・, config: { text: '縺ｶ縺｣螢翫ｌ', inner: 'neon', c1: '#ffffff', c2: '#000000', c3: '#00ffff', glow: '#ff00ff', w1: 0.06, w2: 0.20, w3: 0.38, f: 'RocknRoll One' } },
                { id: '荳謦・, sub: '蠢・ｮｺ驫譫', cat: '繧ｪ繝ｪ繝代・繧ｹ繝ｭ繝・ヨ迚ｹ蛹・, config: { text: '荳謦・, inner: 'silver', c1: '#ffffff', c2: '#000000', c3: '#aa0000', glow: '#ff0000', w1: 0.03, w2: 0.20, w3: 0.35, f: 'Stick' } },
                { id: '荳・椢', sub: '讌ｵ螟ｪ繝ｻ鮟・, cat: '繧ｪ繝ｪ繝代・繧ｹ繝ｭ繝・ヨ迚ｹ蛹・, config: { text: '荳・椢', inner: 'gold', c1: '#ffffff', c2: '#000000', c3: '#ffcc00', glow: '#ffff00', w1: 0.04, w2: 0.25, w3: 0.45, f: 'Zen Kaku Gothic New' } },
                { id: '雜・ｿ辭ｱ', sub: '繝偵Ι繧ｦ讌ｵ', cat: '繝代メ繝ｳ繧ｳ邇矩％', config: { text: '雜・ｿ辭ｱ', inner: 'leopard', c1: '#ffffff', c2: '#000000', c3: '#dd0000', glow: '#ff5500', w1: 0.05, w2: 0.22, w3: 0.40, f: 'Dela Gothic One' } },
                { id: '繝励Ξ繝溘い', sub: '雜・・陌ｹ逋ｺ蜈・, cat: '繝代メ繝ｳ繧ｳ邇矩％', config: { text: '繝励Ξ繝溘い', inner: 'rainbow', c1: '#ffffff', c2: '#000000', c3: '#ffffff', glow: '#ffffff', w1: 0.08, w2: 0.28, w3: 0.50, f: 'Kaisei Tokumin' } },
                { id: '螟ｧ蠖薙ｊ', sub: '邇矩％驥・, cat: '繝代メ繝ｳ繧ｳ邇矩％', config: { text: '螟ｧ蠖薙ｊ', inner: 'gold', c1: '#ffffff', c2: '#221100', c3: '#d4af37', glow: '#ffcc00', w1: 0.04, w2: 0.18, w3: 0.35, f: 'Potta One' } },
                { id: '豼辭ｱ', sub: '襍､轤・, cat: '繝代メ繝ｳ繧ｳ邇矩％', config: { text: '豼辭ｱ', inner: 'flame', c1: '#ffffff', c2: '#000000', c3: '#cc0000', glow: '#ff3300', w1: 0.05, w2: 0.20, w3: 0.38, f: 'Kaisei Tokumin' } }
            ];

            const applyPreset = (p) => {
                setText(p.config.text); setInnerColor(p.config.inner);
                setC1(p.config.c1); setC2(p.config.c2); setC3(p.config.c3);
                setW1(p.config.w1); setW2(p.config.w2); setW3(p.config.w3);
                setGlowColor(p.config.glow); setFontFamily(p.config.f);
                setActivePreset(p.id); setSelectedId('text-layer');
            };

            const exportImage = async () => {
                if (canvasRef.current) {
                    setSelectedId(''); // export荳ｭ縺ｯ驕ｸ謚樊棧繧呈ｶ医☆縺溘ａ荳譎ゅけ繝ｪ繧｢
                    setTimeout(async () => {
                        const canvas = await html2canvas(canvasRef.current, { backgroundColor: '#000', scale: 1.5, useCORS: true });
                        const link = document.createElement('a');
                        link.download = `oripa-banner-${Date.now()}.png`;
                        link.href = canvas.toDataURL('image/png');
                        link.click();
                        setSelectedId('text-layer'); // 謌ｻ縺・
                    }, 100);
                }
            };

            const categories = [...new Set(presets.map(p => p.cat))];

            return (
                <div className="h-screen flex flex-col bg-[#080808]" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onTouchMove={handleMouseMove} onTouchEnd={handleMouseUp} onMouseLeave={handleMouseUp}>
                    <header className="px-4 md:px-6 py-3 border-b border-white/5 flex flex-wrap items-center justify-between bg-black/80 backdrop-blur-2xl z-20 flex-shrink-0">
                        <div className="flex items-center gap-2 md:gap-4">
                            <h1 className="text-base md:text-xl font-black tracking-tighter effect-premium">KIWAMI v8.0 BANNER ED.</h1>
                            <span className="text-[9px] md:text-sm bg-[#5500aa] text-white px-2 py-0.5 rounded font-black tracking-wider">繧ｪ繝ｪ繝代・YouTube繧ｵ繝繝榊・閾ｪ蜍募喧</span>
                        </div>
                        <div className="flex gap-2">
                            <label className="file-upload-btn">
                                ・・閭梧勹逕ｻ蜒・
                                <input type="file" accept="image/*" onChange={bgUpload} ref={fileInputBg} />
                            </label>
                            <label className="file-upload-btn">
                                ワ 繧ｫ繝ｼ繝臥ｭ芽ｿｽ蜉
                                <input type="file" accept="image/*" multiple onChange={itemUpload} ref={fileInputItem} />
                            </label>
                            <button onClick={exportImage} className="premium-btn px-4 md:px-6 py-1.5 md:py-2 rounded text-xs md:text-sm uppercase tracking-widest ml-2">
                                繝舌リ繝ｼPNG蜃ｺ蜉・
                            </button>
                        </div>
                    </header>

                    <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

                        {/* 繝励Ξ繝薙Η繝ｼ/邱ｨ髮・繧ｭ繝｣繝ｳ繝舌せ繧ｨ繝ｪ繧｢ */}
                        <div ref={workspaceRef} className="md:flex-1 workspace-area flex items-center justify-center relative border-b md:border-b-0 md:border-r border-white/10 z-10 flex-shrink-0 min-h-[40vh] md:min-h-0 bg-[#000] overflow-hidden">

                            <div className="absolute top-2 left-2 text-[10px] text-white/40 z-20">1280x720 Canvas (繝励Ξ繝薙Η繝ｼ縺ｯ閾ｪ蜍慕ｸｮ蟆上＆繧後∪縺吶よ枚蟄励ｄ逕ｻ蜒上ｒ繝峨Λ繝・げ縺ｧ遘ｻ蜍募庄閭ｽ)</div>

                            <div ref={canvasRef} className="canvas-bg" style={{ transform: `scale(${scale})` }}>
                                {/* 閭梧勹 */}
                                {bgImage && <img src={bgImage} alt="background" style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }} />}

                                {/* 霑ｽ蜉逕ｻ蜒上Ξ繧､繝､繝ｼ */}
                                {elements.map(el => (
                                    <img
                                        key={el.id} src={el.src} alt="item"
                                        className={`draggable ${selectedId === el.id ? 'selected-item' : ''}`}
                                        style={{ left: el.x, top: el.y, width: el.width, height: el.height, zIndex: el.zIndex }}
                                        onMouseDown={(e) => handleMouseDown(e, el.id)}
                                        onTouchStart={(e) => handleMouseDown(e, el.id)}
                                    />
                                ))}

                                {/* 繝｡繧､繝ｳ繝・く繧ｹ繝医Ξ繧､繝､繝ｼ (蟶ｸ縺ｫ譛蜑埼擇縺ｫ縺ｪ繧九ｈ縺・Index鬮倥ａ) */}
                                <div
                                    className={`draggable ${selectedId === 'text-layer' ? 'selected-item' : ''}`}
                                    style={{ left: textPos.x, top: textPos.y, zIndex: 1000, transform: 'translate(-50%, -50%)' }} // textAnchor="middle"繧偵す繝溘Η繝ｬ繝ｼ繝・
                                    onMouseDown={(e) => handleMouseDown(e, 'text-layer')}
                                    onTouchStart={(e) => handleMouseDown(e, 'text-layer')}
                                >
                                    <KiwamiEngine
                                        text={text} fontSize={fontSize} fontFamily={fontFamily}
                                        c1={c1} c2={c2} c3={c3} w1={w1} w2={w2} w3={w3} inner={innerColor} glow={glowColor} glowInt={glowIntensity}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 謫堺ｽ懊ヱ繝阪Ν */}
                        <div className="w-full md:w-[400px] bg-[#0c0c0c] scroller overflow-y-auto p-4 md:p-6 space-y-6 flex-1 md:flex-none">

                            {/* 驕ｸ謚櫁ｦ∫ｴ縺ｮ繧ｳ繝ｳ繝医Ο繝ｼ繝ｫ */}
                            {selectedId !== 'text-layer' && selectedId !== '' && (
                                <section className="p-3 bg-white/5 border border-white/20 rounded-lg">
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="text-xs font-bold text-white">逕ｻ蜒乗桃菴懆ｨｭ螳・/label>
                                        <button onClick={() => deleteElement(selectedId)} className="text-[10px] bg-red-900/50 text-red-300 px-2 py-1 rounded hover:bg-red-900 border border-red-500">蜑企勁</button>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => handleItemSizeChange(selectedId, 0.9)} className="flex-1 bg-black border border-white/20 rounded p-1 text-xs">邵ｮ蟆・-</button>
                                        <button onClick={() => handleItemSizeChange(selectedId, 1.1)} className="flex-1 bg-black border border-white/20 rounded p-1 text-xs">諡｡螟ｧ +</button>
                                        <button onClick={() => bringForward(selectedId)} className="flex-1 bg-black border border-white/20 rounded p-1 text-xs">謇句燕縺ｸ遘ｻ蜍・/button>
                                    </div>
                                </section>
                            )}

                            <section className={`transition-opacity ${selectedId !== 'text-layer' && selectedId !== '' ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
                                <section className="bg-black/40 border border-[#d4af37]/30 rounded-xl p-3 shadow-[0_0_15px_rgba(212,175,55,0.05)]">
                                    <label className="control-label text-[#fcf6ba] mb-1">櫨 繝画ｴｾ謇九・螳悟・繝・Φ繝励Ξ繝ｼ繝・/label>
                                    {categories.map(cat => (
                                        <div key={cat}>
                                            <div className="cat-label">{cat}</div>
                                            <div className="grid grid-cols-2 gap-2">
                                                {presets.filter(p => p.cat === cat).map(p => (
                                                    <button key={p.id} onClick={() => applyPreset(p)} className={`preset-badge ${activePreset === p.id ? 'active' : ''}`}>
                                                        <span className="preset-title">{p.id}</span>
                                                        <span className="preset-name">{p.sub}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </section>

                                <section className="space-y-4 pt-4 border-t border-white/5 mt-6">
                                    <div className="space-y-1">
                                        <label className="control-label">蜈･蜉帙ユ繧ｭ繧ｹ繝・/label>
                                        <input type="text" value={text} onChange={(e) => { setText(e.target.value); setActivePreset(''); }} className="w-full bg-white/5 border border-white/10 rounded p-3 text-xl font-black outline-none focus:border-[#d4af37]" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="control-label flex justify-between">
                                            <span>繝輔か繝ｳ繝・/ 繧ｵ繧､繧ｺ {fontSize}px</span>
                                        </label>
                                        <div className="flex gap-2">
                                            <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="flex-1 bg-black border border-white/10 rounded p-2 text-sm outline-none cursor-pointer">
                                                {fonts.map(f => <option key={f.name} value={f.name}>{f.label}</option>)}
                                            </select>
                                            <button onClick={() => setFontSize(fontSize - 10)} className="bg-white/10 px-3 rounded font-bold">-</button>
                                            <button onClick={() => setFontSize(fontSize + 10)} className="bg-white/10 px-3 rounded font-bold">+</button>
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <label className="control-label">貍泌・繝・け繧ｹ繝√Ε・域枚蟄怜・驛ｨ・・/label>
                                        <div className="grid grid-cols-4 gap-1">
                                            {['gold', 'silver', 'flame', 'rainbow', 'zebra', 'diamond', 'leopard', 'neon'].map(id => (
                                                <button key={id} onClick={() => setInnerColor(id)} className={`py-1 rounded text-[9px] font-black border transition-all ${innerColor === id ? 'bg-[#d4af37] border-[#d4af37] text-black' : 'bg-transparent border-white/10 opacity-50 hover:opacity-100 uppercase'}`}>
                                                    {id}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-5 pt-6 border-t border-white/5 pb-10 mt-6">
                                    <h3 className="text-[11px] font-black text-[#d4af37] tracking-widest flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-[#d4af37] rounded-full animate-pulse" />邵∝叙繧翫Ξ繧､繝､繝ｼ蠕ｮ隱ｿ謨ｴ
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="space-y-1">
                                            <div className="flex justify-between items-end"><label className="control-label mb-0 text-[9px]">1. 讌ｵ邏ｰ蜀・棧</label><input type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="w-8 h-6 bg-transparent cursor-pointer border-0 p-0" /></div>
                                            <input type="range" min="0" max="0.15" step="0.01" value={w1} onChange={(e) => setW1(parseFloat(e.target.value))} className="w-full" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex justify-between items-end"><label className="control-label mb-0 text-[9px]">2. 驥榊字荳ｭ髢捺棧</label><input type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="w-8 h-6 bg-transparent cursor-pointer border-0 p-0" /></div>
                                            <input type="range" min="0.05" max="0.30" step="0.01" value={w2} onChange={(e) => setW2(parseFloat(e.target.value))} className="w-full" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex justify-between items-end"><label className="control-label mb-0 text-[9px]">3. 雎ｪ闖ｯ螟冶｣・棧</label><input type="color" value={c3} onChange={(e) => setC3(e.target.value)} className="w-8 h-6 bg-transparent cursor-pointer border-0 p-0" /></div>
                                            <input type="range" min="0.10" max="0.65" step="0.01" value={w3} onChange={(e) => setW3(parseFloat(e.target.value))} className="w-full" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex justify-between items-end"><label className="control-label mb-0 text-[9px]">4. 閭悟ｾ檎匱蜈・/label><input type="color" value={glowColor} onChange={(e) => setGlowColor(e.target.value)} className="w-8 h-6 bg-transparent cursor-pointer border-0 p-0" /></div>
                                            <input type="range" min="0" max="30" step="1" value={glowIntensity} onChange={(e) => setGlowIntensity(parseInt(e.target.value))} className="w-full" />
                                        </div>
                                    </div>
                                </section>
                            </section>
                        </div>
                    </div>
                </div>
            );
        };

        const KiwamiEngine = ({ text, fontSize, fontFamily, c1, c2, c3, w1, w2, w3, inner, glow, glowInt }) => {
            const getFill = () => {
                switch (inner) {
                    case 'gold': return 'url(#kiwami-gold)'; case 'silver': return 'url(#kiwami-silver)';
                    case 'flame': return 'url(#kiwami-flame)'; case 'rainbow': return 'url(#kiwami-rainbow)';
                    case 'zebra': return 'url(#kiwami-zebra)'; case 'diamond': return 'url(#kiwami-diamond)';
                    case 'neon': return 'url(#kiwami-neon)'; case 'leopard': return 'url(#kiwami-leopard)';
                    default: return 'url(#kiwami-gold)';
                }
            };

            const viewWidth = text.length * fontSize * 1.6;
            const viewHeight = fontSize * 3.0;

            return (
                <svg width={viewWidth} height={viewHeight} viewBox={`0 0 ${viewWidth} ${viewHeight}`} style={{ overflow: 'visible', pointerEvents: 'none' }} xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="kiwami-gold" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#fcf6ba" /><stop offset="25%" stopColor="#bf953f" />
                            <stop offset="50%" stopColor="#fef08a" /><stop offset="75%" stopColor="#bf953f" />
                            <stop offset="100%" stopColor="#714e06" />
                        </linearGradient>
                        <linearGradient id="kiwami-silver" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#fff" /><stop offset="40%" stopColor="#999" /><stop offset="100%" stopColor="#444" />
                        </linearGradient>
                        <linearGradient id="kiwami-flame" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#ff0" /><stop offset="40%" stopColor="#f40" /><stop offset="100%" stopColor="#800" />
                        </linearGradient>
                        <linearGradient id="kiwami-rainbow" x1="0%" y1="50%" x2="100%" y2="50%">
                            <stop offset="0%" stopColor="red" /><stop offset="16%" stopColor="yellow" /><stop offset="33%" stopColor="lime" /><stop offset="50%" stopColor="cyan" /><stop offset="66%" stopColor="blue" /><stop offset="83%" stopColor="magenta" /><stop offset="100%" stopColor="red" />
                        </linearGradient>
                        <linearGradient id="kiwami-neon" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#0ff" /><stop offset="100%" stopColor="#f0f" /></linearGradient>
                        <radialGradient id="kiwami-diamond" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#fff" /><stop offset="40%" stopColor="#ccfbff" /><stop offset="100%" stopColor="#30d5c8" /></radialGradient>
                        <pattern id="kiwami-zebra" patternUnits="userSpaceOnUse" width="40" height="40" patternTransform="rotate(45)"><rect width="40" height="40" fill="white" /><rect width="20" height="40" fill="black" /></pattern>
                        <pattern id="kiwami-leopard" patternUnits="userSpaceOnUse" width="60" height="60">
                            <rect width="60" height="60" fill="#f4c542" />
                            <circle cx="15" cy="15" r="9" fill="#331e0a" /><circle cx="15" cy="15" r="4" fill="#a0522d" />
                            <circle cx="45" cy="40" r="10" fill="#331e0a" /><circle cx="45" cy="40" r="5" fill="#a0522d" />
                        </pattern>
                        <filter id="kiwami-glow" x="-100%" y="-100%" width="300%" height="300%">
                            <feGaussianBlur stdDeviation={glowInt} result="blur" />
                            <feColorMatrix in="blur" type="matrix" values={`0 0 0 0 ${parseInt(glow.slice(1, 3), 16) / 255} 0 0 0 0 ${parseInt(glow.slice(3, 5), 16) / 255} 0 0 0 0 ${parseInt(glow.slice(5, 7), 16) / 255} 0 0 0 1.2 0`} />
                        </filter>
                        <filter id="kiwami-shadow"><feDropShadow dx="0" dy={fontSize * 0.08} stdDeviation={fontSize * 0.05} floodOpacity="0.9" /></filter>
                    </defs>
                    <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={fontSize} fill={glow} filter="url(#kiwami-glow)" style={{ fontFamily: fontFamily, fontWeight: '900' }}>{text}</text>
                    <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={fontSize} stroke={c3} strokeWidth={fontSize * w3} strokeLinejoin="round" fill={c3} filter="url(#kiwami-shadow)" style={{ fontFamily: fontFamily, fontWeight: '900' }}>{text}</text>
                    <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={fontSize} stroke={c2} strokeWidth={fontSize * w2} strokeLinejoin="round" fill={c2} style={{ fontFamily: fontFamily, fontWeight: '900' }}>{text}</text>
                    <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={fontSize} stroke={c1} strokeWidth={fontSize * w1} strokeLinejoin="round" fill={c1} style={{ fontFamily: fontFamily, fontWeight: '900' }}>{text}</text>
                    <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={fontSize} fill={getFill()} style={{ fontFamily: fontFamily, fontWeight: '900' }}>{text}</text>
                </svg>
            );
        };

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);
    
