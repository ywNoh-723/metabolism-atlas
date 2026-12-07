/* ================= 전체 지도 (overview map) ================= */
const OV_W = 2400, OV_H = 3760;
/* regions: [title, pid to open, x, y, w, h, chapter] */
const OV_REG = [
 ["Pentose phosphate pathway","ppp",30,90,490,500,22],
 ["Glycolysis ↔ Gluconeogenesis","gng",540,90,430,900,22],
 ["Glycogen 대사","glycsyn",990,90,630,250,22],
 ["Ketone bodies","ketone",990,560,630,260,23],
 ["TCA cycle","",990,990,630,450,22],
 ["Lipolysis · FA 활성화","lipolysis",1640,90,730,330,23],
 ["β-Oxidation (+ 불포화 · peroxisome)","betaox",1640,440,730,520,23],
 ["홀수 사슬 · 분지 아미노산","betaox",1640,980,730,300,23],
 ["Complex lipids","cplx",30,610,490,400,24],
 ["FA 합성 · 연장 · Eicosanoid","fas",30,1030,490,330,24],
 ["Cholesterol · Steroid · Bile acid","chol",30,1380,490,340,24],
 ["N 획득","nfix",30,1740,490,250,25],
 ["NH₄⁺ 동화","nh4",540,1740,420,250,25],
 ["Urea cycle","urea",980,1740,640,250,25],
 ["아미노산 family 요약 (전구체 · 분해) ↓ 상세","aasyn",1640,1300,730,690,25],
 ["α-KG family · Glu Gln Pro Arg","aasyn",30,2030,380,900,25],
 ["OAA family · Asp Asn Lys Thr Met","aasyn",420,2030,380,900,25],
 ["Pyruvate family · Ala Val Leu Ile","aasyn",810,2030,380,900,25],
 ["3-PG family · Ser Gly Cys","aasyn",1200,2030,380,900,25],
 ["방향족 · Phe Tyr Trp","aasyn",1590,2030,420,900,25],
 ["Histidine","aasyn",2020,2030,350,900,25],
 ["Purine de novo 합성 → IMP → AMP · GMP","purine",30,2980,800,760,26],
 ["Purine 분해 · salvage → uric acid","purdeg",840,2980,600,760,26],
 ["Pyrimidine 합성 · 분해","pyrsyn",1450,2980,550,760,26],
 ["dNTP · dTMP (DNA 재료)","dntp",2010,2980,360,760,26]
];
/* nodes: id: [label, x, y, loc, opts{m: match name, d: duplicate reference}] */
const TC = (deg) => [Math.round(1240 + 165 * Math.cos(deg * Math.PI / 180)), Math.round(1215 + 165 * Math.sin(deg * Math.PI / 180))];
const OV_N = {
 glc:["Glucose",760,150,"cyto"], g6p:["Glucose-6-P",760,250,"cyto"], f6p:["Fructose-6-P",760,340,"cyto"],
 f16:["Fructose-1,6-BP",760,430,"cyto"], dhap:["DHAP",610,520,"cyto"], gap:["Glyceraldehyde-3-P",760,520,"cyto"],
 bpg:["1,3-Bisphosphoglycerate",760,600,"cyto"], pg3:["3-Phosphoglycerate",760,680,"cyto"], pg2:["2-Phosphoglycerate",760,760,"cyto"],
 pep:["PEP",760,840,"cyto"], pyr:["Pyruvate",760,930,"cyto"], lac:["Lactate",600,930,"cyto"], sorb:["Sorbitol",600,150,"cyto"],
 g3pl:["Glycerol-3-P",600,610,"cyto"],
 pgl:["6-P-Glucono-δ-lactone",400,250,"cyto",{m:"6-Phosphoglucono-δ-lactone"}], pgn:["6-Phosphogluconate",400,340,"cyto"],
 ru5p:["Ribulose-5-P",180,340,"cyto"], r5p:["Ribose-5-P",100,440,"cyto"], x5p:["Xylulose-5-P",290,440,"cyto"],
 s7p:["G3P + S7P",190,530,"cyto",{m:"Sedoheptulose-7-P"}], e4p:["E4P + F6P",400,530,"cyto",{m:"Erythrose-4-P"}],
 starch:["Starch · Glycogen (식이)",1090,150,"gut",{m:"Maltose"}], g1p:["Glucose-1-P",1060,250,"cyto"],
 udpg:["UDP-glucose",1270,250,"cyto"], glyg:["Glycogen",1490,250,"cyto"],
 accoa:["Acetyl-CoA",1060,930,"mito"],
 oaa:["Oxaloacetate",...TC(180),"mito"], cit:["Citrate",...TC(225),"mito"], icit:["Isocitrate",...TC(270),"mito"],
 akg:["α-Ketoglutarate",...TC(315),"mito"], sca:["Succinyl-CoA",...TC(0),"mito"], suc:["Succinate",...TC(45),"mito"],
 fum:["Fumarate",...TC(90),"mito"], mal:["Malate",...TC(135),"mito"],
 aacoa:["Acetoacetyl-CoA",1060,760,"mito"], hmg:["HMG-CoA",1270,760,"mito"], acac:["Acetoacetate",1490,760,"mito"],
 bhb:["D-β-Hydroxybutyrate",1490,640,"mito"], acetone:["Acetone",1270,640,"blood"], leu:["Leucine (분해)",1080,640,"mito",{m:"Leucine",d:1}],
 tag:["Triacylglycerol",1740,160,"cyto"], fa:["Fatty acid",1970,160,"cyto"], gly:["Glycerol",1740,270,"cyto"],
 acyl:["Acyl-CoA (cytosol)",2200,160,"mem",{m:"Acyl-CoA"}], acar:["Acyl-carnitine",2200,290,"mem"],
 acylm:["Acyl-CoA (matrix)",2200,500,"mito",{m:"Acyl-CoA"}], enoyl:["trans-Δ²-Enoyl-CoA",2200,600,"mito"],
 hyd:["L-3-Hydroxyacyl-CoA",2200,700,"mito"], keto:["3-Ketoacyl-CoA",2200,800,"mito"],
 vlcfa:["VLCFA-CoA (peroxisome)",1790,500,"perox",{m:"VLCFA-CoA"}], cis3:["cis-Δ³-Enoyl-CoA",1950,580,"mito",{m:"cis-Δ³-Dodecenoyl-CoA"}],
 tr3:["trans-Δ³-Enoyl-CoA",1950,690,"mito"], diene:["2,4-Dienoyl-CoA",1770,800,"mito",{m:"trans-Δ²,cis-Δ⁴-Dienoyl-CoA"}],
 prop:["Propionyl-CoA",1970,1060,"mito"], mmc:["Methylmalonyl-CoA",1970,1190,"mito",{m:"L-Methylmalonyl-CoA"}],
 vim:["Val · Ile · Met",1760,1060,"mito",{m:"Valine",d:1}],
 accc:["Acetyl-CoA (cytosol)",420,1090,"cyto",{m:"Acetyl-CoA"}], malc:["Malonyl-CoA",250,1090,"cyto"], palm:["Palmitate (C16)",95,1090,"cyto",{m:"Palmitate"}],
 ole:["Stearate → Oleate",95,1180,"er",{m:"Oleoyl-CoA"}], lin:["Linoleate",75,1270,"er",{m:"Linoleoyl-CoA"}],
 ara:["Arachidonate",200,1270,"er"], eic:["PG · TX · LT",335,1270,"er",{m:"Prostaglandins"}],
 pa:["Phosphatidic acid",420,670,"er"], dag:["Diacylglycerol",240,670,"er"], tagc:["Triacylglycerol",85,750,"er"],
 pc:["Phosphatidylcholine",290,750,"er"], cdpdag:["CDP-DAG",450,750,"er",{m:"CDP-diacylglycerol"}],
 pe:["Phosphatidylethanolamine",150,830,"er"], pipg:["PI · PG · Cardiolipin",420,830,"er",{m:"Phosphatidylinositol"}],
 ps:["Phosphatidylserine",150,910,"er"], serp:["Serine + Palmitoyl-CoA",390,910,"er"], cer:["Ceramide",390,975,"er"],
 sphl:["Sphingolipids",215,975,"er",{m:"Sphingomyelin"}],
 aacc:["Acetoacetyl-CoA (cytosol)",415,1440,"cyto",{m:"Acetoacetyl-CoA"}], hmgc:["HMG-CoA (cytosol)",220,1440,"cyto",{m:"HMG-CoA"}],
 mev:["Mevalonate",78,1440,"cyto"], sq:["Squalene",80,1530,"er",{m:"Squalene (C30)"}], chol:["Cholesterol",240,1530,"er"],
 ce:["Cholesteryl ester",410,1530,"er"], bile:["Bile acids",250,1620,"er",{m:"Cholic acid"}], preg:["Pregnenolone",90,1620,"mito"],
 ster:["Steroid hormones",120,1695,"er",{m:"Progesterone"}],
 n2:["N₂",100,1800,"bact"], no3:["NO₃⁻",100,1920,"cyto"], no2:["NO₂⁻",260,1920,"chloro"], nh4:["NH₄⁺",420,1860,"cyto"],
 akgd:["α-Ketoglutarate (TCA)",660,1800,"mito",{d:1}], glu:["Glutamate",660,1910,"mito"], gln:["Glutamine",870,1910,"cyto"],
 nhco:["NH₄⁺ + HCO₃⁻",1080,1790,"mito"], cp:["Carbamoyl-P",1080,1890,"mito"], urea:["Urea",1080,1960,"cyto"],
 cit2:["Citrulline",1270,1790,"mito"], orn:["Ornithine",1270,1880,"cyto"], arg:["Arginine",1270,1960,"cyto"],
 asp:["Aspartate",1480,1790,"cyto"], asa:["Argininosuccinate",1480,1880,"cyto"], fumd:["Fumarate (TCA)",1480,1960,"cyto",{d:1}],
 p_akg:["α-Ketoglutarate",1770,1370,"mito",{d:1}], a_akg:["Glu · Gln · Pro · Arg",2130,1370,"cyto",{m:"Glutamate"}],
 p_oaa:["Oxaloacetate",1770,1450,"mito",{d:1}], a_oaa:["Asp · Asn · Met · Thr · Lys · Ile",2130,1450,"cyto",{m:"Aspartate"}],
 p_pyr:["Pyruvate",1770,1530,"cyto",{d:1}], a_pyr:["Ala · Val · Leu",2130,1530,"cyto",{m:"Alanine"}],
 p_3pg:["3-Phosphoglycerate",1770,1610,"cyto",{d:1}], a_3pg:["Ser · Gly · Cys",2130,1610,"cyto",{m:"Serine"}],
 p_aro:["PEP + Erythrose-4-P",1770,1690,"cyto",{d:1}], a_aro:["Phe · Tyr · Trp",2130,1690,"cyto",{m:"Phenylalanine"}],
 p_prpp:["PRPP + ATP",1770,1770,"cyto",{d:1}], a_his:["His",2130,1770,"cyto",{m:"Histidine"}],
 phety:["Phe · Tyr (분해)",1770,1910,"cyto",{m:"Phenylalanine",d:1}], fumac:["Fumarate + Acetoacetate",2130,1910,"cyto",{d:1}],
 /* 아미노산 생합성 상세 (family별) */
 b_akg:["α-Ketoglutarate",220,2110,"mito",{d:1}], b_glu:["Glutamate",250,2200,"cyto"], b_gln:["Glutamine",95,2200,"cyto"],
 b_ggp:["γ-Glutamyl-P",130,2300,"cyto"], b_gsa:["Glu-5-semialdehyde",130,2395,"cyto",{m:"Glutamate-5-semialdehyde"}],
 b_p5c:["Δ¹-P5C",130,2490,"cyto",{m:"Δ¹-Pyrroline-5-carboxylate"}], b_pro:["Proline",130,2585,"cyto"],
 b_nag:["N-Acetylglutamate",320,2300,"cyto"], b_orn:["Ornithine",320,2420,"cyto"], b_cit:["Citrulline",320,2540,"mito"],
 b_asa:["Argininosuccinate",320,2660,"cyto"], b_arg:["Arginine",320,2780,"cyto"],
 b_oaa:["Oxaloacetate",620,2110,"mito",{d:1}], b_asp:["Aspartate",640,2200,"cyto"], b_asn:["Asparagine",490,2200,"cyto"],
 b_aspp:["β-Aspartyl-P",640,2290,"cyto"], b_asd:["Asp-β-semialdehyde",640,2380,"cyto",{m:"β-Aspartyl semialdehyde"}],
 b_lys:["Lysine",500,2490,"cyto"], b_hser:["Homoserine",705,2490,"cyto"], b_thr:["Threonine",520,2640,"cyto"],
 b_osh:["O-Succinyl-Hser",705,2600,"cyto",{m:"O-Succinylhomoserine"}], b_cysta:["Cystathionine",705,2700,"cyto"],
 b_hcy:["Homocysteine",705,2800,"cyto"], b_met:["Methionine",705,2895,"cyto"], b_sam:["SAM",530,2895,"cyto",{m:"S-Adenosylmethionine"}],
 b_pyr:["Pyruvate",1010,2110,"cyto",{d:1}], b_ala:["Alanine",870,2110,"cyto"], b_al:["α-Acetolactate",1010,2200,"cyto"],
 b_dhiv:["α,β-Dihydroxyisovalerate",1010,2295,"cyto"], b_kiv:["α-Ketoisovalerate",1010,2390,"cyto"],
 b_val:["Valine",890,2490,"cyto"], b_ipm:["α-Isopropylmalate",1100,2490,"cyto"], b_kic:["α-Ketoisocaproate",1100,2590,"cyto"],
 b_leu:["Leucine",1100,2690,"cyto"], b_thr2:["Threonine (OAA family)",920,2620,"cyto",{m:"Threonine",d:1}],
 b_kb:["α-Ketobutyrate",920,2720,"cyto"], b_ile:["Isoleucine",920,2850,"cyto"],
 b_3pg:["3-Phosphoglycerate",1390,2110,"cyto",{d:1}], b_php:["3-P-Hydroxypyruvate",1390,2200,"cyto",{m:"3-Phosphohydroxypyruvate"}],
 b_pser:["3-Phosphoserine",1390,2290,"cyto"], b_ser:["Serine",1390,2380,"cyto"], b_gly:["Glycine",1270,2490,"cyto"],
 b_ch2:["N⁵,N¹⁰-CH₂-THF",1270,2580,"cyto",{m:"N⁵,N¹⁰-Methylene-THF"}], b_oas:["O-Acetylserine",1500,2490,"cyto"],
 b_cysb:["Cysteine (세균·식물)",1494,2590,"cyto",{m:"Cysteine"}], b_hcy2:["Homocysteine ← Met",1290,2700,"cyto",{m:"Homocysteine",d:1}],
 b_cysta2:["Cystathionine",1400,2790,"cyto"], b_cysm:["Cysteine (포유류)",1400,2885,"cyto",{m:"Cysteine"}],
 b_pe4:["PEP + Erythrose-4-P",1790,2110,"cyto",{d:1}], b_dahp:["DAHP",1790,2195,"cyto"], b_shik:["Shikimate",1790,2280,"cyto"],
 b_s3p:["Shikimate-3-P",1790,2365,"cyto"], b_epsp:["EPSP",1790,2450,"cyto"], b_chor:["Chorismate",1790,2535,"cyto"],
 b_prep:["Prephenate",1690,2630,"cyto"], b_phe:["Phenylalanine",1655,2745,"cyto"], b_tyr:["Tyrosine",1655,2870,"cyto"],
 b_anth:["Anthranilate",1910,2630,"cyto"], b_igp:["Indole-3-glycerol-P",1910,2740,"cyto"], b_trp:["Tryptophan",1910,2870,"cyto"],
 b_r5p:["Ribose-5-P (PPP)",2195,2110,"cyto",{m:"Ribose-5-P",d:1}], b_prpp:["PRPP",2195,2200,"cyto"],
 b_prat:["Phosphoribosyl-ATP",2195,2300,"cyto"], b_aicar:["AICAR → purine",2095,2420,"cyto",{m:"AICAR"}],
 b_igph:["Imidazole glycerol-P",2270,2420,"cyto"], b_hol:["Histidinol",2270,2540,"cyto"], b_his:["Histidine",2270,2660,"cyto"],
 /* Ch.26 nucleotide */
 n_r5p:["Ribose-5-P (PPP)",150,3060,"cyto",{m:"Ribose-5-P",d:1}], n_prpp:["PRPP",150,3155,"cyto"], n_pra:["5-P-Ribosyl-β-amine",150,3250,"cyto",{m:"5-Phosphoribosyl-β-amine"}],
 n_gar:["GAR",150,3345,"cyto"], n_fgar:["FGAR",150,3440,"cyto"], n_fgam:["FGAM",150,3535,"cyto"], n_air:["AIR",150,3630,"cyto"],
 n_cair:["CAIR",400,3630,"cyto"], n_saicar:["SAICAR",400,3535,"cyto"], n_aicar:["AICAR",400,3440,"cyto"], n_faicar:["FAICAR",400,3345,"cyto"], n_imp:["IMP",400,3250,"cyto"],
 n_samp:["Adenylosuccinate",650,3155,"cyto"], n_amp:["AMP",650,3060,"cyto"], n_xmp:["XMP",650,3345,"cyto"], n_gmp:["GMP",650,3440,"cyto"], n_gtp:["GDP · GTP",650,3535,"cyto",{m:"GTP"}],
 n_nmp:["AMP · IMP · GMP",1140,3060,"cyto",{m:"AMP",d:1}], n_ado:["Adenosine",930,3160,"cyto"], n_ino:["Inosine",1140,3160,"cyto"], n_guo:["Guanosine",1340,3160,"cyto"],
 n_hyp:["Hypoxanthine",1140,3270,"cyto"], n_gua:["Guanine",1340,3270,"cyto"], n_simp:["IMP (salvage)",950,3270,"cyto",{m:"IMP"}], n_sgmp:["GMP (salvage)",1340,3390,"cyto",{m:"GMP"}],
 n_xan:["Xanthine",1140,3390,"cyto"], n_ua:["Uric acid → 소변 (gout)",1140,3510,"cyto",{m:"Uric acid"}],
 n_hco:["HCO₃⁻ + Gln + 2 ATP",1580,3060,"cyto",{m:"Glutamine"}], n_cp:["Carbamoyl-P (cytosol)",1580,3150,"cyto",{m:"Carbamoyl-P"}], n_ca:["Carbamoyl-aspartate",1580,3240,"cyto"],
 n_dho:["Dihydroorotate",1580,3330,"cyto"], n_oro:["Orotate",1580,3420,"cyto"], n_omp:["OMP",1580,3510,"cyto"], n_ump:["UMP",1580,3600,"cyto"],
 n_udp:["UDP",1760,3600,"cyto"], n_utp:["UTP",1760,3510,"cyto"], n_ctp:["CTP",1760,3420,"cyto"],
 n_cu:["Cytosine · Uracil",1880,3080,"cyto"], n_bala:["β-Alanine + NH₄⁺ + CO₂",1880,3170,"cyto",{m:"β-Alanine"}], n_thy:["Thymine",1880,3270,"cyto"], n_baib:["β-Aminoisobutyrate",1880,3360,"cyto"],
 n_ndp:["NDP (ADP·GDP·CDP·UDP)",2190,3060,"cyto",{m:"NDP (ADP · GDP · CDP · UDP)"}], n_dndp:["dNDP → dNTP (DNA)",2190,3160,"cyto",{m:"dNDP"}],
 n_dudp:["dUDP",2090,3260,"cyto"], n_dcdp:["dCDP",2290,3260,"cyto"], n_dump:["dUMP",2190,3380,"cyto"], n_dtmp:["dTMP",2190,3480,"cyto"], n_dttp:["dTTP (DNA)",2075,3580,"cyto",{m:"dTTP"}],
 n_ch2:["CH₂-THF",2320,3430,"cyto",{m:"N⁵,N¹⁰-Methylene-THF"}], n_dhf:["DHF",2320,3570,"cyto",{m:"Dihydrofolate"}], n_thf:["THF",2190,3660,"cyto",{m:"Tetrahydrofolate"}]
};
/* edges: [from, to, enzymeId|null, label|null, pathway tags, opts{c: curve offset, rev, lo:[dx,dy]}] */
const OV_E = [
 ["glc","g6p","hk",null,"gng recip glycsyn"],["g6p","f6p","pgi",null,"gng recip",{rev:1}],["f6p","f16","pfk1",null,"recip"],
 ["f16","gap","aldolase",null,"gng recip",{rev:1}],["f16","dhap","aldolase","",""],["dhap","gap",null,"TPI","gng",{rev:1}],
 ["gap","bpg","gapdh",null,"gng",{rev:1}],["bpg","pg3","pgk",null,"gng",{rev:1}],["pg3","pg2","pgam",null,"gng",{rev:1}],
 ["pg2","pep","enolase",null,"gng",{rev:1}],["pep","pyr","pk",null,"recip"],["pyr","lac","ldh",null,"gng",{rev:1}],
 ["f16","f6p","fbpase1",null,"gng recip",{c:140}],["g6p","glc","g6pase",null,"gng glycdeg",{c:140,cross:1}],
 ["pyr","oaa","pc",null,"gng fas",{c:70}],["oaa","pep","pepck",null,"gng",{c:50}],["glc","sorb","ar",null,"ppp"],
 ["dhap","g3pl","g3pdh",null,"lipolysis cplx",{rev:1}],
 ["g6p","pgl","g6pd",null,"ppp"],["pgl","pgn","lactonase",null,"ppp"],["pgn","ru5p","pgd",null,"ppp"],
 ["ru5p","r5p","rpi",null,"ppp",{rev:1}],["ru5p","x5p","rpe",null,"ppp",{rev:1}],["x5p","s7p","tk",null,"ppp",{rev:1}],["r5p","s7p","tk","","ppp"],
 ["s7p","e4p","ta",null,"ppp",{rev:1}],["e4p","f6p","tk",null,"ppp",{c:30}],
 ["starch","glc","amylase","α-amylase · maltase","glycdeg"],["g6p","g1p","pgm_g",null,"glycsyn glycdeg",{rev:1}],
 ["g1p","udpg","ugp",null,"glycsyn"],["udpg","glyg","gs",null,"glycsyn"],["glyg","g1p","gp","GP (phosphorolysis)","glycdeg",{c:80}],
 ["pyr","accoa","pdh",null,"betaox"],["accoa","cit","cs",null,""],["oaa","cit","cs","",""],
 ["cit","icit",null,"aconitase","",{ring:1,lo:[-34,6]}],["icit","akg",null,"IDH","",{ring:1}],["akg","sca",null,"α-KGDH","",{ring:1}],["sca","suc",null,"SCS","",{ring:1}],
 ["suc","fum",null,"SDH","",{ring:1}],["fum","mal",null,"fumarase","",{ring:1}],["mal","oaa","mdh_m","MDH","",{rev:1,ring:1}],
 ["accoa","aacoa","thiolase",null,"ketone"],["aacoa","hmg","hmgcs_m",null,"ketone"],["hmg","acac","hmgcl",null,"ketone aacat"],
 ["acac","bhb","bdh",null,"ketone",{rev:1}],["acac","acetone","spont","자발적","ketone"],["acac","aacoa","scot","SCOT (말초)","ketone",{c:-55}],
 ["leu","hmg","bckdh","BCAT · BCKDH …","aacat"],
 ["tag","fa","atgl","ATGL · HSL · MGL","lipolysis"],["tag","gly","atgl","","lipolysis"],
 ["gly","g3pl","gk","glycerol kinase (간)","lipolysis gng",{c:-250}],["fa","acyl","acs",null,"carnitine"],
 ["acyl","acar","cpt1",null,"carnitine"],["acar","acylm","cpt2",null,"carnitine"],
 ["acylm","enoyl","acad",null,"betaox"],["enoyl","hyd","ech",null,"betaox"],["hyd","keto","hadh",null,"betaox"],
 ["keto","accoa","thiolase",null,"betaox ketone",{c:-60}],["keto","acylm","thiolase","thiolase ↻ (Cn−2)","betaox",{c:220}],
 ["vlcfa","acylm","acox","ACOX · chain shortening","perox"],["cis3","enoyl","eci",null,"betaox"],["tr3","enoyl","eci","","betaox"],
 ["diene","tr3","decr",null,"betaox"],["keto","prop",null,"홀수 사슬 마지막 3C","betaox",{c:40}],
 ["prop","mmc","pcc","PCC (biotin) · epimerase","betaox aacat"],["mmc","sca","mcm","mutase (B₁₂)","betaox aacat"],
 ["vim","prop",null,"분해","aacat"],
 ["cit","accc","acly","citrate shuttle · ACLY","fas",{c:-140}],["accc","malc","acc",null,"fas"],["malc","palm","ks","FAS I","fas"],
 ["palm","ole","elovl","elongase · SCD","elong"],["lin","ara","d6d","Δ⁶ · elong · Δ⁵","elong eico"],["ara","eic","cox","COX / LOX","eico"],
 ["g3pl","pa","gpat","GPAT · AGPAT","cplx",{lo:[34,30]}],["pa","dag","lipin",null,"cplx"],["dag","tagc","dgat",null,"cplx",{lo:[-18,12]}],
 ["dag","pc","cpt_pc","CDP-choline","cplx"],["dag","pe","ept","CDP-ethanolamine","cplx",{lo:[0,32]}],["pe","ps","pss","base exchange","cplx",{rev:1}],
 ["pa","cdpdag","cds",null,"cplx"],["cdpdag","pipg","pis",null,"cplx"],["serp","cer","kss","SPT (PLP) …","cplx",{lo:[-90,0]}],["cer","sphl","sms",null,"cplx",{lo:[0,24]}],
 ["accc","aacc","thiolase","","chol",{c:-30,loc:"cyto"}],["aacc","hmgc","hmgcs_c",null,"chol"],["hmgc","mev","hmgr",null,"chol"],
 ["mev","sq","sqs","IPP → FPP → squalene","chol"],["sq","chol","sqle","lanosterol → ~20 steps","chol"],["chol","ce","acat",null,"chol"],
 ["chol","bile","cyp7a1",null,"chol"],["chol","preg","desmolase",null,"chol",{lo:[-16,10]}],["preg","ster","hsd3b","→ progesterone →","chol"],
 ["n2","nh4","nase",null,"nfix"],["no3","no2","nr",null,"nfix"],["no2","nh4","nir",null,"nfix",{cross:0}],
 ["akgd","glu","gdh",null,"nh4"],["nh4","glu",null,"+ NH₄⁺","nh4"],["glu","gln","gs_n",null,"nh4"],["gln","glu","gogat",null,"nh4",{c:-45,cross:0}],
 ["nhco","cp","cps1",null,"urea nh4"],["cp","cit2","otc",null,"urea"],["orn","cit2","otc","","urea"],["cit2","asa","ass",null,"urea"],
 ["asp","asa","ass","","urea"],["asa","arg","asl",null,"urea"],["asa","fumd","asl","","urea"],["arg","orn","arg1",null,"urea"],["arg","urea","arg1","","urea"],
 ["p_akg","a_akg","gdh","GDH · transamination","aasyn aacat",{rev:1}],["p_oaa","a_oaa","ast","AST (PLP)","aasyn aacat",{rev:1}],
 ["p_pyr","a_pyr","alt","ALT · BCAT","aasyn aacat",{rev:1}],["p_3pg","a_3pg","phgdh",null,"aasyn"],
 ["p_aro","a_aro","dahps","shikimate → chorismate","aasyn"],["p_prpp","a_his","atppr",null,"aasyn"],
 ["phety","fumac","hgd","PAH → … → HGD","aacat"],
 /* 아미노산 생합성 상세 */
 ["b_akg","b_glu","gdh","GDH · transamination","aasyn",{rev:1}],["b_glu","b_gln","gs_n",null,"aasyn"],
 ["b_glu","b_ggp","ggk",null,"aasyn"],["b_ggp","b_gsa","g5sdh","G5S-DH (NADPH)","aasyn"],["b_gsa","b_p5c",null,"자발적 고리화","aasyn"],
 ["b_p5c","b_pro","p5cr","P5C reductase","aasyn"],["b_glu","b_nag","nags","NAGS","aasyn"],["b_nag","b_orn",null,"4단계 (세균)","aasyn"],
 ["b_orn","b_cit","otc",null,"aasyn"],["b_cit","b_asa","ass",null,"aasyn"],["b_asa","b_arg","asl",null,"aasyn"],
 ["b_oaa","b_asp","ast","AST","aasyn",{rev:1}],["b_asp","b_asn","asns","Asn synthetase","aasyn"],["b_asp","b_aspp","ak","aspartokinase","aasyn"],
 ["b_aspp","b_asd","asd","ASA-DH","aasyn"],["b_asd","b_lys","dhdps","DHDPS · DAP","aasyn"],["b_asd","b_hser","hsd","Hser-DH","aasyn"],
 ["b_hser","b_thr","thrs","HSK · Thr synthase","aasyn"],["b_hser","b_osh","hst","MetA","aasyn"],["b_osh","b_cysta","cgs","CGS (+Cys)","aasyn"],
 ["b_cysta","b_hcy","cbl","CBL","aasyn"],["b_hcy","b_met","mets","Met synthase (B₁₂)","aasyn"],["b_met","b_sam","sams","SAM synthetase","aasyn"],
 ["b_sam","b_hcy",null,"CH₃ 전달 → SAH","aasyn",{c:-60}],
 ["b_pyr","b_ala","alt","ALT","aasyn",{rev:1}],["b_pyr","b_al","als","ALS (TPP)","aasyn"],["b_al","b_dhiv","kari","KARI","aasyn"],
 ["b_dhiv","b_kiv","dhad","DHAD","aasyn"],["b_kiv","b_val","bcat","BCAT","aasyn"],["b_kiv","b_ipm","ipms","IPMS (+AcCoA)","aasyn"],
 ["b_ipm","b_kic","ipmdh","IPMI · IPMDH","aasyn"],["b_kic","b_leu","bcat","BCAT","aasyn"],["b_thr2","b_kb","td","Thr deaminase","aasyn"],
 ["b_kb","b_ile","als","ALS · KARI · DHAD · BCAT","aasyn"],
 ["b_3pg","b_php","phgdh",null,"aasyn"],["b_php","b_pser","psat","PSAT","aasyn"],["b_pser","b_ser","psp","PSP","aasyn"],
 ["b_ser","b_gly","shmt",null,"aasyn",{rev:1}],["b_gly","b_ch2",null,"Gly cleavage (+THF)","aasyn"],["b_ser","b_oas","sat","SAT","aasyn"],
 ["b_oas","b_cysb","oass","OASS (+H₂S)","aasyn"],["b_hcy2","b_cysta2","cbs",null,"aasyn"],["b_ser","b_cysta2","cbs","","aasyn"],
 ["b_cysta2","b_cysm","cse",null,"aasyn"],
 ["b_pe4","b_dahp","dahps","DAHP synthase","aasyn"],["b_dahp","b_shik",null,"3단계 (DHQ)","aasyn"],["b_shik","b_s3p",null,"shikimate kinase","aasyn"],
 ["b_s3p","b_epsp","epsps","EPSPS (+PEP)","aasyn"],["b_epsp","b_chor","chs","chorismate synthase","aasyn"],
 ["b_chor","b_prep","cm","CM","aasyn"],["b_chor","b_anth","anths","anthranilate synthase","aasyn"],
 ["b_prep","b_phe","pdt","PDT · AT","aasyn"],["b_prep","b_tyr","pdhy","prephenate DH","aasyn",{c:-140,lo:[22,-16]}],["b_phe","b_tyr","pah","PAH (포유류)","aasyn"],
 ["b_anth","b_igp",null,"+PRPP · 3단계","aasyn"],["b_igp","b_trp","trps","Trp synthase (+Ser)","aasyn"],
 ["b_r5p","b_prpp",null,"PRPP synthetase","aasyn"],["b_prpp","b_prat","atppr","ATP-PRT (+ATP)","aasyn"],
 ["b_prat","b_igph",null,"4단계 (+Gln)","aasyn"],["b_prat","b_aicar",null,"","aasyn"],["b_igph","b_hol",null,"탈수 · AT · 탈인산","aasyn"],
 ["b_hol","b_his",null,"histidinol DH","aasyn"],
 /* Ch.26 nucleotide */
 ["n_r5p","n_prpp","prs","PRPP synthetase","purine"],["n_prpp","n_pra","ppat","Gln:PRPP AT","purine"],["n_pra","n_gar","garsyn","GAR synthetase (+Gly)","purine"],
 ["n_gar","n_fgar","gart","GAR Tfase (N¹⁰-CHO-THF)","purine"],["n_fgar","n_fgam","fgams","FGAM synthetase (+Gln)","purine"],["n_fgam","n_air","airs","AIR synthetase","purine"],
 ["n_air","n_cair","airc","AIR carboxylase (+CO₂)","purine"],["n_cair","n_saicar","saicars","SAICAR synthetase (+Asp)","purine"],["n_saicar","n_aicar","adsl","ADSL (−fumarate)","purine"],
 ["n_aicar","n_faicar","aicart","AICAR Tfase (N¹⁰-CHO-THF)","purine"],["n_faicar","n_imp","impch","IMP cyclohydrolase","purine"],
 ["n_imp","n_samp","adss","ADSS (+Asp, GTP)","purine"],["n_samp","n_amp","adsl","ADSL","purine"],["n_imp","n_xmp","impdh","IMPDH","purine"],["n_xmp","n_gmp","gmps","GMP synthetase (+Gln, ATP)","purine"],
 ["n_gmp","n_gtp","ndpk","NMPK · NDPK","purine"],
 ["n_nmp","n_ado","ntase","5'-nucleotidase","purdeg"],["n_nmp","n_ino","ntase","","purdeg"],["n_nmp","n_guo","ntase","","purdeg"],["n_ado","n_ino","ada","ADA","purdeg"],
 ["n_ino","n_hyp","pnp","PNP (+Pi)","purdeg"],["n_guo","n_gua","pnp","PNP","purdeg"],["n_hyp","n_xan","xo","XO","purdeg"],["n_gua","n_xan","gda","guanine deaminase","purdeg"],
 ["n_xan","n_ua","xo","XO","purdeg"],["n_hyp","n_simp","hgprt","HGPRT (+PRPP)","purdeg"],["n_gua","n_sgmp","hgprt","HGPRT","purdeg"],
 ["n_hco","n_cp","cps2","CPS-II","pyrsyn"],["n_cp","n_ca","atcase","ATCase (+Asp)","pyrsyn"],["n_ca","n_dho","dhoase","DHOase","pyrsyn"],["n_dho","n_oro","dhodh","DHODH (mito 막)","pyrsyn",{cross:1}],
 ["n_oro","n_omp","oprt","OPRTase (+PRPP)","pyrsyn"],["n_omp","n_ump","odc","OMP decarboxylase","pyrsyn"],["n_ump","n_udp","nmpk","NMPK","pyrsyn"],["n_udp","n_utp","ndpk","NDPK","pyrsyn"],
 ["n_utp","n_ctp","ctps","CTP synthetase (+Gln)","pyrsyn"],["n_cu","n_bala","pyrdeg","DPD → … (3단계)","pyrsyn"],["n_thy","n_baib","pyrdeg","DPD → …","pyrsyn"],
 ["n_ndp","n_dndp","rnr","RNR","dntp"],["n_dndp","n_dudp",null,"","dntp"],["n_dndp","n_dcdp",null,"","dntp"],
 ["n_dudp","n_dump","dutpase","dUTPase","dntp"],["n_dcdp","n_dump","dcmpd","dCMP deaminase","dntp"],["n_dump","n_dtmp","ts","TS","dntp"],["n_dtmp","n_dttp","nmpk","NMPK · NDPK","dntp"],
 ["n_ch2","n_dhf","ts","","dntp"],["n_dhf","n_thf","dhfr","DHFR (NADPH)","dntp"],["n_thf","n_ch2","shmt","SHMT (Ser)","dntp"]
];
/* feedback 억제 (⊣) 태그: [억제받는 반응 "from>to", 억제자, 쪽(1 오른쪽 / -1 왼쪽)] */
const OV_INH = [
 ["b_glu>b_ggp","Pro",-1],["b_glu>b_gln","누적 8종",-1],
 ["b_asp>b_aspp","Lys·Thr·Met",1],["b_asd>b_hser","Thr",1],["b_asd>b_lys","Lys",-1],["b_hser>b_osh","Met",1],
 ["b_pyr>b_al","Val",1],["b_kiv>b_ipm","Leu",1],["b_thr2>b_kb","Ile",1],
 ["b_3pg>b_php","Ser",1],["b_ser>b_oas","Cys",1],
 ["b_pe4>b_dahp","Phe·Tyr·Trp",1],["b_chor>b_prep","Phe·Tyr",-1],["b_chor>b_anth","Trp",1],
 ["b_prpp>b_prat","His",1],
 ["n_r5p>n_prpp","ADP·GDP",1],["n_prpp>n_pra","AMP·GMP 계열",1],["n_prpp>n_pra","PRPP",-1,"+"],["n_imp>n_samp","AMP",-1],["n_imp>n_xmp","GMP",1],
 ["n_hyp>n_xan","Allopurinol",-1],
 ["n_hco>n_cp","UDP·UTP",1],["n_hco>n_cp","ATP·PRPP",-1,"+"],["n_cp>n_ca","CTP (E. coli)",1],
 ["n_ndp>n_dndp","dATP",1],["n_ndp>n_dndp","ATP",-1,"+"],["n_dcdp>n_dump","dTTP",1]
];

/* short enzyme labels used on the map (cards keep full names) */
const OV_SHORT={hk:"HK",pgi:"PGI",pfk1:"PFK-1",aldolase:"aldolase",gapdh:"GAPDH",pgk:"PGK",pgam:"PGAM",enolase:"enolase",pk:"PK",ldh:"LDH",
 fbpase1:"FBPase-1",g6pase:"G6Pase",pc:"PC",pepck:"PEPCK",ar:"AR",g3pdh:"G3PDH",g6pd:"G6PD",lactonase:"lactonase",pgd:"6PGD",rpi:"RPI",rpe:"RPE",
 tk:"TKT",ta:"TAL",pgm_g:"PGM",ugp:"UGP",gs:"GS",pdh:"PDH",cs:"CS",thiolase:"thiolase",hmgcs_m:"HMGCS",hmgcl:"HMG-CoA lyase",bdh:"β-HBDH",
 acs:"ACS",cpt1:"CPT-1",cpt2:"CPT-2",acad:"ACAD",ech:"ECH",hadh:"HADH",eci:"isomerase",decr:"DECR",acc:"ACC",lipin:"lipin",dgat:"DGAT",
 cds:"CDS",pis:"PIS",sms:"SMS",hmgcs_c:"HMGCS",hmgr:"HMGR",acat:"ACAT",cyp7a1:"7α-OHase",desmolase:"desmolase",nase:"nitrogenase",
 nr:"NR",nir:"NiR",gdh:"GDH",gs_n:"GS",gogat:"GOGAT",cps1:"CPS-I",otc:"OTC",ass:"ASS",asl:"ASL",arg1:"arginase",phgdh:"PHGDH",atppr:"ATP-PRT",ggk:"γ-Glu kinase",shmt:"SHMT",cbs:"CBS",cse:"CSE",
 prs:"PRPP synthetase",ppat:"Gln:PRPP AT",ntase:"5'-nucleotidase",pnp:"PNP",xo:"XO",hgprt:"HGPRT",cps2:"CPS-II",atcase:"ATCase",dhodh:"DHODH",rnr:"RNR",ts:"TS",dhfr:"DHFR"};
/* ---------- geometry & render ---------- */
const ovState = { vb: { x: 0, y: 0, w: OV_W, h: OV_H }, focus: "", built: false };
function ovTextW(t, size) { let w = 0; for (const ch of String(t)) w += /[ㄱ-힣]/.test(ch) ? size * 0.98 : /[A-Z0-9]/.test(ch) ? size * 0.64 : size * 0.56; return w; }
function ovBox(id) { const n = OV_N[id]; const w = Math.max(58, ovTextW(n[0], 13) + 22); return { x: n[1], y: n[2], w: w, h: 28 }; }
function ovClip(b, tx, ty) { const dx = tx - b.x, dy = ty - b.y; if (!dx && !dy) return [b.x, b.y]; const sx = dx ? (b.w / 2 + 3) / Math.abs(dx) : Infinity, sy = dy ? (b.h / 2 + 3) / Math.abs(dy) : Infinity; const s = Math.min(sx, sy); return [b.x + dx * s, b.y + dy * s]; }
function ovEdgeGeom(e) {
  const A = ovBox(e[0]), B = ovBox(e[1]), o = e[5] || {}, c = o.c || 0;
  const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
  const cx = (A.x + B.x) / 2 + px * c, cy = (A.y + B.y) / 2 + py * c;
  const p0 = ovClip(A, c ? cx : B.x, c ? cy : B.y), p1 = ovClip(B, c ? cx : A.x, c ? cy : A.y);
  const mx = c ? 0.25 * p0[0] + 0.5 * cx + 0.25 * p1[0] : (p0[0] + p1[0]) / 2, my = c ? 0.25 * p0[1] + 0.5 * cy + 0.25 * p1[1] : (p0[1] + p1[1]) / 2;
  const d = c ? `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}` : `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
  const lift = !c && !o.lo && Math.abs(dx) > Math.abs(dy) * 1.5 ? -24 : 0;
  let rx = 0, ry = 0;
  if (o.ring) { const ux = mx - 1240, uy = my - 1215, ul = Math.hypot(ux, uy) || 1; rx = ux / ul * 34; ry = uy / ul * 34; }
  return { d: d, mx: mx + rx + (o.lo ? o.lo[0] : 0), my: my + ry + (o.lo ? o.lo[1] : 0) + (o.ring ? 0 : lift) };
}
/* ---------- compartments ---------- */
const OV_LOCS = [["cyto","Cytosol"],["mito","Mitochondrial matrix"],["mem","Mitochondrial membrane"],["er","ER"],["perox","Peroxisome"],["blood","혈액 · 세포 밖"],["gut","장관 (lumen)"],["chloro","Chloroplast (식물)"],["bact","N-fixing bacteria"]];
const OV_ZONE = { cyto: "cyto", er: "cyto", mito: "mito", mem: "mito", perox: "perox", blood: "blood", gut: "gut", chloro: "chloro", bact: "bact" };
/* where a reaction happens: explicit override > enzyme location > shared node location > product location */
function ovEdgeLoc(e) {
  const o = e[5] || {}; if (o.loc) return o.loc;
  const en = e[2] && E[e[2]]; if (en && en.loc && OV_ZONE[en.loc]) return en.loc;
  const a = OV_N[e[0]][3], b = OV_N[e[1]][3]; return a === b ? a : b;
}
/* crosses a membrane boundary (transport or shuttle included in the arrow) */
function ovCross(e) { const o = e[5] || {}; if (o.cross !== undefined) return !!o.cross; return OV_ZONE[OV_N[e[0]][3]] !== OV_ZONE[OV_N[e[1]][3]]; }
const locTag = l => " @" + l + (l === "mem" ? " @mito" : "");
function ovLocCounts() { const c = {}; OV_E.forEach(e => { if (!e[2] && !e[3]) return; const l = ovEdgeLoc(e); c[l] = (c[l] || 0) + 1; if (l === "mem") c.mito = (c.mito || 0) + 1; }); return c; }
function ovCellPanel() {
  const c = ovLocCounts(), f = ovState.focus, cur = f && f.charAt(0) === "@" ? f.slice(1) : "";
  const area = (l, inner) => `<g class="cz${cur === l ? " on" : ""}" data-loc="${l}" role="button" tabindex="0" aria-label="${h((OV_LOCS.find(x => x[0] === l) || [l, l])[1])}">${inner}</g>`;
  const t = (x, y, s, l, size) => `<text x="${x}" y="${y}" class="czt" style="font-size:${size || 12}px">${h(s)}${l && c[l] ? ` (${c[l]})` : ""}</text>`;
  const svg = `<svg class="cell" viewBox="0 0 340 300" role="img" aria-label="세포 내 위치 도식">
    ${area("blood", `<rect x="4" y="4" width="332" height="30" rx="8" style="fill:var(--l-blood)"/>${t(170, 24, "혈액 · 세포 밖", "blood")}`)}
    ${area("cyto", `<rect x="10" y="42" width="320" height="168" rx="38" class="pm" style="fill:var(--l-cyto)"/>${t(64, 196, "Cytosol", "cyto")}`)}
    <circle cx="76" cy="112" r="26" class="nuc"/><text x="76" y="116" class="czt" style="font-size:11px">핵</text>
    ${area("er", `<path d="M40 82 Q76 56 112 82 M34 96 Q76 62 118 96 M34 130 Q76 162 118 130 M40 144 Q76 168 112 144" class="erp"/>${t(132, 160, "ER", "er", 11.5)}`)}
    ${area("perox", `<circle cx="138" cy="70" r="16" style="fill:var(--l-perox)" class="org"/>${t(138, 102, "Peroxisome", "perox", 10.5)}`)}
    ${area("mem", `<ellipse cx="254" cy="132" rx="70" ry="42" style="fill:var(--l-mem)" class="org"/>`)}
    ${area("mito", `<ellipse cx="254" cy="132" rx="58" ry="31" style="fill:var(--l-mito)" class="org"/><path d="M214 128 q8 -16 16 0 t16 0 t16 0 t16 0 t16 0" class="cris"/>${t(254, 155, "Matrix", "mito", 11)}`)}
    ${t(254, 84, "Mito membrane", "mem", 10.5)}
    ${area("gut", `<rect x="4" y="218" width="332" height="28" rx="8" style="fill:var(--l-gut)"/>${t(170, 237, "장관 lumen (소화·흡수)", "gut")}`)}
    ${area("chloro", `<rect x="4" y="254" width="162" height="40" rx="8" style="fill:var(--l-chloro)"/>${t(85, 278, "Chloroplast (식물)", "chloro", 11)}`)}
    ${area("bact", `<rect x="174" y="254" width="162" height="40" rx="8" style="fill:var(--l-bact)"/>${t(255, 278, "N₂-fixing bacteria", "bact", 11)}`)}
  </svg>`;
  let list = "";
  if (cur) {
    const seen = new Set(), items = [];
    OV_E.forEach(e => { if (!e[2] && !e[3]) return; const l = ovEdgeLoc(e); if (!(l === cur || (cur === "mito" && l === "mem"))) return;
      const k = e[2] || e[3]; if (seen.has(k)) return; seen.add(k); items.push(e); });
    list = `<div class="dsec"><h5>${cur === "mito" ? "Mitochondria (matrix + membrane)" : h(OV_LOCS.find(x => x[0] === cur)[1])}에서 일어나는 반응 (${items.length})</h5><div class="linklist">${items.map(e => e[2] ? `<button class="linkbtn" data-enz="${h(e[2])}"><span class="lsw l-${ovEdgeLoc(e)}"></span>${h(OV_SHORT[e[2]] || enzName(e[2]))}${ovCross(e) ? " ┆" : ""}</button>` : `<span class="chip">${h(e[3])}</span>`).join("")}</div></div>`;
  }
  return `${backBtn()}<div class="eyebrow" style="color:var(--accent)">세포 내 위치</div><h3>반응은 어디서 일어나나</h3>
   <p class="sub">지도의 화살표가 반응이 일어나는 compartment 색으로 칠해집니다. 아래 그림에서 구역을 누르면 그곳의 반응만 남기고 목록을 보여 줍니다. 괄호 안 숫자는 지도에 그린 반응 수입니다.</p>
   ${svg}
   <div class="linklist" style="margin-top:8px">${cur ? `<button class="linkbtn" data-loc="">위치 필터 해제</button>` : ""}<button class="linkbtn" id="ovLocOff">위치 색칠 끄기</button></div>
   ${list}
   <div class="dsec"><h5>읽는 법</h5><p class="empty-hint">점선 화살표는 막을 건너는 반응입니다 (수송체나 shuttle 포함 — 예: PDH 전 pyruvate 유입, citrate shuttle, malate shuttle, G6Pase의 ER 유입, urea cycle의 ornithine·citrulline). Membrane 반응(CPT-1, acyl-CoA synthetase)은 mitochondria 필터에 함께 나옵니다. ER 막 효소는 대부분 cytosol 쪽 면에서 작동하므로 cytosol과 같은 구역으로 봅니다.</p></div>`;
}
function ovEdgeState(e) { const en = e[2] && E[e[2]]; if (S.st === "none" || !en || !en.st || !en.st[S.st]) return ""; return DIR[en.st[S.st][0]][0]; }
function ovSvg() {
  let reg = "", edges = "", labels = "", nodes = "";
  OV_REG.forEach(r => {
    reg += `<g class="ov-reg"><rect x="${r[2]}" y="${r[3]}" width="${r[4]}" height="${r[5]}" rx="14" style="fill:var(--c${r[6]});stroke:var(--c${r[6]})"/>` +
      `<text x="${r[2] + 14}" y="${r[3] + 24}" class="ov-rt" ${r[1] ? `data-go="${r[1]}||" role="button" tabindex="0"` : ""} style="fill:var(--c${r[6]})">${h(r[0])}${r[1] ? " ›" : ""}</text></g>`;
  });
  const tags = {}, pills = {};
  OV_E.forEach((e, i) => {
    const g = ovEdgeGeom(e), o = e[5] || {}, st = ovEdgeState(e), ke = e[2] && E[e[2]] && E[e[2]].key, lc = ovEdgeLoc(e), cr = ovCross(e), tg0 = (e[4] || "") + (ke ? " __key" : "") + (e[2] && DRUG_BY_ENZ[e[2]] ? " __drug" : ""), tg = tg0 + locTag(lc);
    [e[0], e[1]].forEach(n => tags[n] = (tags[n] || "") + " " + tg0);
    edges += `<path d="${g.d}" class="ov-e${st ? " s-" + st : ""}${ke ? " keye" : ""} lc-${lc}${cr ? " cross" : ""}" data-p="${tg}" data-ei="${i}" marker-end="url(#ovArr)"${o.rev ? ' marker-start="url(#ovArrS)"' : ""}/>`;
    const lab0 = e[3] === null ? (e[2] ? (OV_SHORT[e[2]] || enzName(e[2])) : "") : e[3], lab = lab0 && ke ? "◆ " + lab0 : lab0;
    if (lab) {
      const w = ovTextW(lab, 11) + 12; pills[e[0] + ">" + e[1]] = { x: g.mx, y: g.my, w: w, h: 18 };
      labels += `<g class="ov-l lc-${lc}${e[2] ? " k" : ""}${ke ? " key " + keyClass(E[e[2]]) : ""}${st ? " s-" + st : ""}" data-p="${tg}" ${e[2] ? `data-enz="${h(e[2])}" role="button" tabindex="0"` : ""}><rect x="${(g.mx - w / 2).toFixed(1)}" y="${(g.my - 9).toFixed(1)}" width="${w.toFixed(1)}" height="18" rx="9"/><text x="${g.mx.toFixed(1)}" y="${(g.my + 4).toFixed(1)}">${h(lab)}${st ? (st === "up" ? " ↑" : st === "down" ? " ↓" : " ~") : ""}</text></g>`;
    }
  });
  let inh = "";
  OV_INH.forEach(r => {
    const t = pills[r[0]]; if (!t) return; const act = r[3] === "+", lab = (act ? "⊕ " : "⊣ ") + r[1], bw = ovTextW(lab, 11) + 14, x = t.x + r[2] * (t.w / 2 + 4 + bw / 2);
    const ed = OV_E.find(e => e[0] + ">" + e[1] === r[0]) || [], enz = ed[2];
    inh += `<g class="ov-inh${act ? " act" : ""}" data-p="${h(ed[4] || "")} __inh${enz && E[enz] && E[enz].key ? " __key" : ""}"${enz ? ` data-enz="${h(enz)}" role="button" tabindex="0"` : ""}><title>${h(r[1])} → ${h(enz ? (OV_SHORT[enz] || enzName(enz)) : "")} ${act ? "활성화" : "억제"}</title><rect x="${(x - bw / 2).toFixed(1)}" y="${(t.y - 9).toFixed(1)}" width="${bw.toFixed(1)}" height="18" rx="9"/><text x="${x.toFixed(1)}" y="${(t.y + 4).toFixed(1)}">${h(lab)}</text></g>`;
  });
  Object.keys(OV_N).forEach(id => {
    const n = OV_N[id], b = ovBox(id), o = n[4] || {};
    nodes += `<g class="ov-n${o.d ? " dup" : ""}" data-p="${(tags[id] || "") + locTag(n[3])}" data-mol="${h(o.m || n[0])}" data-nid="${id}" role="button" tabindex="0"><rect x="${(b.x - b.w / 2).toFixed(1)}" y="${b.y - 14}" width="${b.w.toFixed(1)}" height="28" rx="6" class="l-${n[3]}" style="fill:var(--l-${n[3]})"/><text x="${b.x}" y="${b.y + 4.5}">${h(n[0])}</text></g>`;
  });
  return `<svg id="ovSvg" viewBox="0 0 ${OV_W} ${OV_H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="전체 대사 지도">
   <defs><marker id="ovArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/></marker>
   <marker id="ovArrS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/></marker></defs>
   <rect x="0" y="0" width="${OV_W}" height="${OV_H}" style="fill:var(--surface)"/>
   <text x="30" y="58" class="ov-title">전체 대사 지도 · Ch.22–26</text>
   ${reg}<g>${edges}</g><g>${labels}</g><g>${inh}</g><g>${nodes}</g></svg>`;
}
function ovApplyVB() { const s = $("#ovSvg"); if (s) { const v = ovState.vb; s.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`); } }
function ovZoom(f, cx, cy) {
  const v = ovState.vb, nw = Math.min(OV_W * 1.4, Math.max(260, v.w * f)), k = nw / v.w;
  if (cx === undefined) { cx = v.x + v.w / 2; cy = v.y + v.h / 2; }
  v.x = cx - (cx - v.x) * k; v.y = cy - (cy - v.y) * k; v.w = nw; v.h = v.h * k; ovApplyVB();
}
function ovRatio() { const w = $("#ovWrap"); return w && w.clientWidth ? w.clientHeight / w.clientWidth : OV_H / OV_W; }
function ovFit() { const r = ovRatio(); let w = OV_W, h = OV_W * r; if (h < OV_H) { h = OV_H; w = OV_H / r; } ovState.vb = { x: (OV_W - w) / 2, y: (OV_H - h) / 2, w: w, h: h }; ovApplyVB(); }
function ovCenterOn(x, y, w) { const v = ovState.vb, r = ovRatio(); v.w = w; v.h = w * r; v.x = x - w / 2; v.y = y - v.h / 2; ovApplyVB(); }
function ovPt(ev) { const s = $("#ovSvg"), p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; }
function ovSetLoc(on) {
  ovState.locmode = on; const s = $("#ovSvg"); if (s) s.classList.toggle("locmode", on);
  const b = $("#ovLoc"); if (b) b.setAttribute("aria-pressed", on);
  if (on) S.sel = { t: "cell" }; else { if (S.sel && S.sel.t === "cell") S.sel = null; if (ovState.focus.charAt(0) === "@") { ovState.focus = ""; const f = $("#ovFocus"); if (f) f.value = ""; } }
  ovHighlight(); renderDetail(); syncSheet();
}
function ovSetFocusLoc(l) {
  ovState.focus = l ? "@" + l : ""; const f = $("#ovFocus"); if (f) f.value = ovState.focus;
  if (!ovState.locmode) { ovSetLoc(true); return; } S.sel = { t: "cell" }; ovHighlight(); renderDetail(); syncSheet();
}
function ovHighlight() {
  const s = $("#ovSvg"); if (!s) return; const f = ovState.focus;
  s.classList.toggle("focus", !!f); s.classList.toggle("locmode", !!ovState.locmode);
  s.querySelectorAll("[data-p]").forEach(el => el.classList.toggle("on", !!f && (" " + el.dataset.p + " ").indexOf(" " + f + " ") >= 0));
  s.querySelectorAll(".ov-n").forEach(el => el.classList.toggle("sel", !!S.sel && S.sel.t === "mol" && splitMol(el.dataset.mol).indexOf(S.sel.id) >= 0));
  s.querySelectorAll(".ov-l.k").forEach(el => el.classList.toggle("sel", !!S.sel && S.sel.t === "enz" && el.dataset.enz === S.sel.id));
}
function renderOverview() {
  const el = $("#v-overview");
  const pids = Array.from(new Set(OV_E.map(e => (e[4] || "").split(" ")).flat().filter(Boolean)));
  el.innerHTML = `<div class="ov-bar">
    <div class="ov-ctl"><label for="ovFocus" class="sr">강조할 경로</label><select id="ovFocus"><option value="">경로 강조: 전체</option><option value="__key">◆ 핵심 단계만 (rate-limiting · committed · 비가역)</option><option value="__drug">약물 · 질환 관련 효소만</option><optgroup label="세포 내 위치">${OV_LOCS.map(l => `<option value="@${l[0]}">${h(l[1])}</option>`).join("")}</optgroup>${CHS.map(c => `<optgroup label="${h(CH[c])}">${P.filter(p => p.ch === c && pids.indexOf(p.id) >= 0).map(p => `<option value="${p.id}">${h(p.short)}</option>`).join("")}</optgroup>`).join("")}</select>
    <input id="ovSearch" type="search" placeholder="분자·효소 찾기 (예: HMG-CoA, CPT-1)" autocomplete="off"></div>
    <div class="ov-ctl"><button class="toggle" id="ovLoc" aria-pressed="${!!ovState.locmode}">세포 내 위치</button><button class="toggle" id="ovIn" aria-label="확대">＋</button><button class="toggle" id="ovOut" aria-label="축소">－</button><button class="toggle" id="ovFit">전체 보기</button></div>
    <p class="ov-hint">드래그로 이동 · 휠/핀치로 확대 · 효소(알약)·분자(상자)를 누르면 카드, 구역 제목을 누르면 상세 도식으로 이동. 점선 상자는 다른 구역 분자의 참조입니다. ◆ 표시 효소는 핵심 단계입니다 (분홍 rate-limiting · 금색 committed · 회색 비가역). 빨간 ⊣ 태그는 억제(주로 최종산물 feedback), 초록 ⊕ 태그는 활성화입니다 (아미노산 · nucleotide 구역).</p></div>
   <div class="ov-layout"><div class="ov-wrap" id="ovWrap">${ovSvg()}</div><aside class="detail" id="ovDetail" aria-live="polite"></aside></div>`;
  $("#ovFocus").value = ovState.focus;
  if (!ovState.built) { ovState.built = true; if (isPhone()) ovCenterOn(860, 640, 720); else ovFit(); } else ovApplyVB(); ovHighlight(); renderDetail(); ovBind();
}
function ovBind() {
  const wrap = $("#ovWrap"), svg = $("#ovSvg"), ptrs = new Map(); let start = null, moved = false, pinch = null;
  wrap.addEventListener("wheel", ev => { ev.preventDefault(); const p = ovPt(ev); ovZoom(Math.pow(1.0018, ev.deltaY), p[0], p[1]); }, { passive: false });
  svg.addEventListener("pointerdown", ev => { ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]); moved = false; start = { x: ev.clientX, y: ev.clientY, vb: Object.assign({}, ovState.vb) }; if (ptrs.size === 2) { const a = Array.from(ptrs.values()); pinch = { d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), vb: Object.assign({}, ovState.vb) }; } });
  svg.addEventListener("pointermove", ev => {
    if (!ptrs.has(ev.pointerId)) return; ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]);
    const r = svg.getBoundingClientRect(), scale = Math.max(ovState.vb.w / r.width, ovState.vb.h / r.height);
    if (ptrs.size === 2 && pinch) { const a = Array.from(ptrs.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); const mid = { clientX: (a[0][0] + a[1][0]) / 2, clientY: (a[0][1] + a[1][1]) / 2 }; ovState.vb = Object.assign({}, pinch.vb); ovApplyVB(); const p = ovPt(mid); ovZoom(pinch.d / d, p[0], p[1]); moved = true; return; }
    if (!start) return; const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (!moved) { try { svg.setPointerCapture(ev.pointerId); } catch (e) {} }
    moved = true; ovState.vb.x = start.vb.x - dx * scale; ovState.vb.y = start.vb.y - dy * scale; ovApplyVB();
  });
  const end = ev => { ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) { ovState.dragged = moved; start = null; } };
  svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
  $("#ovFocus").addEventListener("change", ev => { const v = ev.target.value; if (v.charAt(0) === "@") { ovSetFocusLoc(v.slice(1)); return; } ovState.focus = v; ovHighlight(); if (S.sel && S.sel.t === "cell") renderDetail(); });
  $("#ovSearch").addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); ovFind(ev.target.value); } });
  $("#ovSearch").addEventListener("change", ev => ovFind(ev.target.value));
}
function ovFind(q) {
  q = String(q || "").trim().toLowerCase(); if (!q) return;
  const nid = Object.keys(OV_N).find(id => OV_N[id][0].toLowerCase().indexOf(q) >= 0 || ((OV_N[id][4] || {}).m || "").toLowerCase().indexOf(q) >= 0);
  if (nid) { const n = OV_N[nid]; S.sel = { t: "mol", id: splitMol((n[4] || {}).m || n[0])[0], disp: n[0] }; ovCenterOn(n[1], n[2], 700); }
  else {
    const ei = OV_E.findIndex(e => e[2] && ((E[e[2]].ab || "") + " " + E[e[2]].n + " " + (e[3] || "")).toLowerCase().indexOf(q) >= 0);
    if (ei < 0) { $("#ovSearch").setCustomValidity("찾는 분자·효소가 지도에 없습니다"); $("#ovSearch").reportValidity(); setTimeout(() => $("#ovSearch").setCustomValidity(""), 1500); return; }
    const g = ovEdgeGeom(OV_E[ei]); S.sel = { t: "enz", id: OV_E[ei][2] }; ovCenterOn(g.mx, g.my, 700);
  }
  ovHighlight(); renderDetail(); syncSheet();
}

document.addEventListener("click", ev => {
  const t = ev.target.closest("#ovLoc,#ovLocOff,[data-loc]"); if (!t) return;
  if (t.id === "ovLoc") { ovSetLoc(!ovState.locmode); return; }
  if (t.id === "ovLocOff") { ovSetLoc(false); return; }
  ovSetFocusLoc(t.dataset.loc);
});
document.addEventListener("keydown", ev => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches && ev.target.matches(".cz[data-loc]")) { ev.preventDefault(); ovSetFocusLoc(ev.target.dataset.loc); } });
