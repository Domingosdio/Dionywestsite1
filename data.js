/* ==========================================================================
   west /tech — Default Seed Data & Local Content Database
   Official Blog & Vault of Dionywest Tech
   ========================================================================== */

const WESTTECH_DEFAULTS = {
  settings: {
    siteName: 'west /tech',
    channelName: 'Dionywest Tech',
    channelHandle: '@DionywestTech',
    channelUrl: 'https://www.youtube.com/@DionywestTech',
    announcementTag: 'NOVO EPISÓDIO',
    announcementText: 'Montámos uma workstation de IA local que corre modelos avançados offline — vê o vídeo e baixa o guia gratuito!',
    heroKicker: 'EDIÇÃO 042 — DIONYWEST TECH',
    heroTitle: 'Tecnologia de ponta explicada sem rodeios.',
    heroSubtitle: 'Análises profundas, inteligência artificial prática, reviews sinceros e um cofre de downloads gratuitos e premium para criadores e programadores.',
    subscribersCount: 148500,
    monthlyReaders: 312400
  },

  articles: [
    {
      id: 'art-ia-local-2026',
      title: 'Como montar uma estação de IA local silenciosa que corre modelos gigantes sem pagar nuvem',
      category: 'IA & Futuro',
      excerpt: 'Testámos uma workstation compacta em alumínio anodizado para rodar LLMs, geração de imagem e transcrição de vídeo 100% offline com latência mínima.',
      image: 'assets/hero-ai.jpg',
      date: '2026-12-22',
      readTime: '7 min',
      author: 'Dionywest',
      views: 42810,
      likes: 1842,
      featured: true,
      youtubeUrl: 'https://www.youtube.com/@DionywestTech',
      linkedDownloadId: 'dl-guia-ia-local',
      content: `
        <p>Nos últimos meses, depender apenas de APIs pagas na nuvem deixou de ser a única opção para quem cria conteúdo, desenvolve software ou trabalha com dados sensíveis. No laboratório do <strong>Dionywest Tech</strong>, construímos uma estação dedicada de inteligência artificial capaz de processar texto, áudio e imagem totalmente offline.</p>
        <h3>Por que vale a pena rodar IA localmente?</h3>
        <ul>
          <li><strong>Privacidade total:</strong> os teus ficheiros, códigos e guiões nunca saem do teu disco rígido.</li>
          <li><strong>Zero mensalidades recorrentes:</strong> depois do hardware configurado, cada prompt custa apenas energia eléctrica.</li>
          <li><strong>Velocidade constante:</strong> mesmo quando a internet está instável, o teu fluxo de trabalho continua intacto.</li>
        </ul>
        <div class="reader-callout"><strong>Dica Dionywest:</strong> Se o teu foco for resposta rápida em texto e resumo de documentos, prioriza sempre largura de banda de memória (VRAM) acima da frequência bruta do processador.</div>
        <h3>Configuração rápida do ambiente</h3>
        <p>Para automatizar a inicialização do teu servidor local com controlo de temperatura e consumo, usamos este perfil base no terminal:</p>
        <pre class="reader-code"><code># Inicia servidor local de inferência otimizado
ollama serve --host 127.0.0.1:11434

# Executa modelo quantizado equilibrado para 16GB VRAM
ollama run qwen3:14b-q4_K_M --verbose</code></pre>
        <p>Podes descarregar o nosso checklist completo de peças, perfis de ventoinhas e scripts de instalação directamente na aba <strong>Downloads</strong> logo abaixo — totalmente grátis.</p>
      `
    },
    {
      id: 'art-setup-programador',
      title: 'O setup minimalista definitivo para programar 8 horas seguidas com foco máximo',
      category: 'Tutoriais',
      excerpt: 'Monitor ultrawide mate, teclado mecânico personalizado, atalhos de produtividade e organização de cabos que transformam qualquer secretária.',
      image: 'assets/coding-studio.jpg',
      date: '2026-12-19',
      readTime: '6 min',
      author: 'Dionywest',
      views: 29450,
      likes: 1290,
      featured: false,
      youtubeUrl: 'https://www.youtube.com/@DionywestTech',
      linkedDownloadId: 'dl-template-vscode',
      content: `
        <p>A diferença entre uma secretária que distrai e um espaço que te coloca em estado de foco profundo está na ergonomia, na iluminação indirecta e na simplicidade dos comandos.</p>
        <h3>Os 3 pilares do nosso espaço de trabalho</h3>
        <ul>
          <li><strong>Luz natural lateral:</strong> reduz o reflexo no ecrã e evita cansaço visual ao fim da tarde.</li>
          <li><strong>Atalhos únicos:</strong> automatizámos a abertura de projectos, terminal e preview com um único comando.</li>
          <li><strong>Superfície limpa:</strong> apenas monitor, teclado mecânico, rato ergonómico, caderno e café.</li>
        </ul>
        <pre class="reader-code"><code>{
  "editor.fontFamily": "JetBrains Mono",
  "editor.fontLigatures": true,
  "editor.lineHeight": 1.65,
  "workbench.colorTheme": "GitHub Dark Default"
}</code></pre>
        <p>A nossa colecção completa de temas, extensões e atalhos já está disponível no cofre gratuito do <strong>west /tech</strong>.</p>
      `
    },
    {
      id: 'art-chips-2nm',
      title: 'A corrida dos chips de 2nm: o que muda realmente no teu próximo telemóvel e portátil',
      category: 'Hardware',
      excerpt: 'Transístores nanosheet, eficiência energética recorde e arrefecimento passivo. Traduzimos a engenharia de silício para a vida real.',
      image: 'assets/microchip-wafer.jpg',
      date: '2026-12-15',
      readTime: '8 min',
      author: 'Dionywest',
      views: 35600,
      likes: 1524,
      featured: false,
      youtubeUrl: 'https://www.youtube.com/@DionywestTech',
      linkedDownloadId: 'dl-ebook-arquitetura',
      content: `
        <p>Cada vez que uma fabricante anuncia uma nova litografia, o marketing promete milagres. Mas o que acontece realmente quando reduzimos os transístores para a escala dos 2 nanómetros?</p>
        <h3>Mais bateria antes de mais força bruta</h3>
        <p>Na prática, o maior salto para quem usa telemóvel ou portátil todos os dias é a <strong>eficiência por watt</strong>. As tarefas pesadas como edição de vídeo 4K, compilação de apps e gravação de ecrã aquecem muito menos o chassi e poupam até 30% de bateria.</p>
        <div class="reader-callout"><strong>Resumo direto:</strong> Não troques de equipamento apenas pelo número do chip — analisa sempre a memória RAM unificada, o sistema de dissipação térmica e a autonomia real medida em uso contínuo.</div>
        <p>Queres dominar arquitectura de computadores, GPU vs NPU e como escolher hardware sem cair em armadilhas de marketing? Confere o nosso guia técnico completo na área Premium.</p>
      `
    },
    {
      id: 'art-review-titanium',
      title: 'Review sincero: 30 dias com o smartphone de titânio mais avançado da nova geração',
      category: 'Reviews',
      excerpt: 'Câmaras em baixa luz, bateria em viagens longas, vídeo log profissional e resistência real sem capa. Todos os pontos fortes e defeitos.',
      image: 'assets/smartphone-review.jpg',
      date: '2026-12-11',
      readTime: '5 min',
      author: 'Dionywest',
      views: 51290,
      likes: 2630,
      featured: false,
      youtubeUrl: 'https://www.youtube.com/@DionywestTech',
      linkedDownloadId: 'dl-luts-cinema',
      content: `
        <p>Depois de quatro semanas a gravar reels, tutoriais e fotos nocturnas exclusivamente com este topo de gama em titânio escovado, temos o veredicto definitivo sem patrocinadores a influenciar a opinião.</p>
        <h3>O que nos impressionou</h3>
        <ul>
          <li>A estabilidade de cor entre a lente principal e a teleobjectiva finalmente é consistente em vídeo.</li>
          <li>A textura mate das laterais em titânio oferece aderência superior e quase não acumula marcas de dedos.</li>
          <li>Autonomia confortável de dia e meio com brilho elevado no exterior.</li>
        </ul>
        <h3>Onde ainda pode melhorar</h3>
        <p>O carregamento rápido continua conservador quando comparado com rivais mais agressivos, e o preço oficial continua proibitivo para a maioria dos estudantes — razão pela qual gravámos também um comparativo com alternativas até 3 vezes mais baratas no canal.</p>
      `
    },
    {
      id: 'art-estudio-youtube',
      title: 'Bastidores do Dionywest Tech: câmara, microfone, luz e edição que prendem atenção',
      category: 'Dionywest Tech',
      excerpt: 'Revelamos exactamente o nosso equipamento de gravação, o painel acústico de madeira e o fluxo de edição que transforma ideias em vídeos virais.',
      image: 'assets/youtube-studio.jpg',
      date: '2026-12-07',
      readTime: '6 min',
      author: 'Dionywest',
      views: 61800,
      likes: 3915,
      featured: false,
      youtubeUrl: 'https://www.youtube.com/@DionywestTech',
      linkedDownloadId: 'dl-pack-criadores',
      content: `
        <p>Muitos inscritos perguntam todos os dias nos comentários: <em>"Dionywest, como é que o teu áudio soa tão limpo e a imagem tão nítida?"</em> A resposta está menos no preço da câmara e muito mais na posição da luz e na acústica da sala.</p>
        <h3>A regra de ouro para crescer no YouTube</h3>
        <ul>
          <li><strong>Áudio antes de imagem:</strong> as pessoas perdoam um vídeo Full HD simples, mas fecham em 3 segundos se o som tiver eco.</li>
          <li><strong>Luz suave a 45 graus:</strong> uma softbox octogonal com grid cria profundidade cinematográfica imediata.</li>
          <li><strong>Ritmo editorial:</strong> corta pausas mortas, varia o enquadramento e entrega valor real logo nos primeiros 15 segundos.</li>
        </ul>
        <p>No cofre Premium encontras o nosso <strong>Pack Criador Pro</strong> com LUTs de cor, efeitos sonoros subtis, overlays minimalistas e o guião modelo usado no canal.</p>
      `
    },
    {
      id: 'art-design-sistema',
      title: 'Como criar ferramentas digitais rápidas, bonitas e lucrativas partindo do zero',
      category: 'Inovação',
      excerpt: 'Do primeiro rascunho à monetização de templates, cursos e packs digitais usando pagamentos modernos acessíveis em qualquer país.',
      image: 'assets/premium-toolkit.jpg',
      date: '2026-12-03',
      readTime: '9 min',
      author: 'Dionywest',
      views: 24720,
      likes: 1188,
      featured: false,
      youtubeUrl: 'https://www.youtube.com/@DionywestTech',
      linkedDownloadId: 'dl-kit-saas',
      content: `
        <p>Conhecimento técnico hoje é um superpoder ainda maior quando transformas o que sabes em produtos digitais úteis: kits de código, guias práticos, presets de vídeo e automações prontas a usar.</p>
        <h3>Estrutura vencedora para o teu ecossistema</h3>
        <p>Combina conteúdo aberto de alta qualidade (que gera confiança e visitas recorrentes) com uma secção <strong>Premium</strong> bem organizada onde os utilizadores podem baixar recursos gratuitos para testar e adquirir pacotes avançados com pagamentos rápidos e familiares.</p>
        <div class="reader-callout"><strong>Dica prática:</strong> Oferece sempre métodos de pagamento adequados ao teu público — em Angola, <strong>Multicaixa Express</strong>; no Brasil, <strong>Pix</strong>; internacionalmente, <strong>Visa/Mastercard</strong>, <strong>PayPal</strong> e <strong>Apple Pay</strong>.</div>
      `
    }
  ],

  downloads: [
    {
      id: 'dl-guia-ia-local',
      title: 'Guia Rápido: IA Local 100% Offline',
      category: 'Guias & E-books',
      isPremium: false,
      priceUsd: 0,
      priceAoa: 0,
      priceBrl: 0,
      version: 'v2.4',
      size: '4.2 MB',
      format: 'MD / TXT',
      downloadsCount: 14920,
      description: 'Checklist completo de hardware, comandos Ollama, recomendações de VRAM e prompts otimizados para produtividade offline.',
      fileName: 'west-tech-guia-ia-local-v2.4.txt',
      fileContent: `WEST /TECH — DIONYWEST TECH\nGUIA RÁPIDO: IA LOCAL 100% OFFLINE (v2.4)\n================================================\n\n1. REQUISITOS RECOMENDADOS\n- RAM: 16GB mínimo (32GB ideal)\n- VRAM GPU: 8GB para modelos 7B-8B | 16GB para modelos 14B\n- Armazenamento: SSD NVMe com pelo menos 50GB livres\n\n2. COMANDOS ESSENCIAIS\nollama serve --host 127.0.0.1:11434\nollama run qwen3:14b-q4_K_M\n\n3. DICA DO CANAL\nSubscreve Dionywest Tech no YouTube para receberes os novos benchmarks!\nhttps://www.youtube.com/@DionywestTech\n`
    },
    {
      id: 'dl-template-vscode',
      title: 'Configuração VS Code Dionywest Edition',
      category: 'Templates & Código',
      isPremium: false,
      priceUsd: 0,
      priceAoa: 0,
      priceBrl: 0,
      version: 'v1.8',
      size: '120 KB',
      format: 'JSON',
      downloadsCount: 22310,
      description: 'O nosso settings.json exacto com fonte JetBrains Mono, formatação automática, ligaduras limpas e atalhos para programar mais depressa.',
      fileName: 'dionywest-vscode-settings.json',
      fileContent: JSON.stringify({
        "west_tech_edition": "Dionywest Tech v1.8",
        "editor.fontFamily": "JetBrains Mono, monospace",
        "editor.fontSize": 14,
        "editor.lineHeight": 1.65,
        "editor.fontLigatures": true,
        "editor.formatOnSave": true,
        "editor.minimap.enabled": false,
        "terminal.integrated.fontSize": 13,
        "workbench.startupEditor": "none"
      }, null, 2)
    },
    {
      id: 'dl-pack-wallpapers',
      title: 'Pack Wallpapers Minimalistas Tech 4K',
      category: 'Softwares',
      isPremium: false,
      priceUsd: 0,
      priceAoa: 0,
      priceBrl: 0,
      version: 'v3.0',
      size: '18.5 MB',
      format: 'SVG / PACK',
      downloadsCount: 19840,
      description: 'Colecção curada de fundos minimalistas inspirados na estética west /tech para monitor ultrawide e smartphone.',
      fileName: 'west-tech-wallpaper-manifest-v3.txt',
      fileContent: `WEST /TECH — WALLPAPER COLLECTION 4K (v3.0)\nInclui 12 variantes em modo escuro (Obsidian) e modo claro (Alabaster).\nCriado pela equipa Dionywest Tech.\n`
    },
    {
      id: 'dl-checklist-seo',
      title: 'Checklist SEO para Blogs & YouTube 2026',
      category: 'Guias & E-books',
      isPremium: false,
      priceUsd: 0,
      priceAoa: 0,
      priceBrl: 0,
      version: 'v1.5',
      size: '1.1 MB',
      format: 'MD',
      downloadsCount: 9840,
      description: 'Passos práticos para posicionar vídeos, miniaturas e artigos no topo das pesquisas e aumentar o tempo de retenção.',
      fileName: 'west-tech-checklist-seo-2026.md',
      fileContent: `# Checklist SEO — west /tech & Dionywest Tech\n\n- [ ] Gancho nos primeiros 10 segundos\n- [ ] Título claro com promessa real\n- [ ] Miniatura com máximo 3 palavras\n- [ ] Link do artigo na descrição do vídeo\n- [ ] CTA para ativar notificações no site\n`
    },
    {
      id: 'dl-pack-criadores',
      title: 'Pack Criador Pro — LUTs, Guiões & Áudio',
      category: 'Templates & Código',
      isPremium: true,
      priceUsd: 14,
      priceAoa: 12500,
      priceBrl: 79,
      version: 'v4.2 PRO',
      size: '420 MB',
      format: 'PACK PRO',
      downloadsCount: 3820,
      description: 'Os mesmos 8 LUTs cinematográficos, 25 efeitos sonoros minimalistas e o guião viral editável usados nos vídeos do Dionywest Tech.',
      fileName: 'dionywest-pack-criador-pro-v4.2.txt',
      fileContent: `LICENÇA PREMIUM DESBLOQUEADA — DIONYWEST TECH\nPack Criador Pro v4.2\n------------------------------------------------\nObrigado por apoiares o canal Dionywest Tech!\nEste ficheiro confirma o teu acesso vitalício aos LUTs, guiões e presets de áudio.\n`
    },
    {
      id: 'dl-ebook-arquitetura',
      title: 'Masterclass Hardware & Chips Modernos',
      category: 'Guias & E-books',
      isPremium: true,
      priceUsd: 9,
      priceAoa: 8000,
      priceBrl: 49,
      version: 'v2.0 PRO',
      size: '64 MB',
      format: 'E-BOOK + MAPAS',
      downloadsCount: 2410,
      description: 'Guia ilustrado de 110 páginas explicando CPU, GPU, NPU, litografia 2nm, memória unificada e como escolher o melhor PC.',
      fileName: 'west-tech-masterclass-hardware-pro.txt',
      fileContent: `LICENÇA PREMIUM DESBLOQUEADA — WEST /TECH\nMasterclass Hardware & Chips Modernos v2.0 PRO\n------------------------------------------------\nConteúdo completo: Arquitetura ARM vs x86, NPUs locais, Benchmarks reais.\n`
    },
    {
      id: 'dl-kit-saas',
      title: 'Kit Starter Blog + Loja Digital (Código)',
      category: 'Softwares',
      isPremium: true,
      priceUsd: 19,
      priceAoa: 17000,
      priceBrl: 99,
      version: 'v1.2 PRO',
      size: '38 MB',
      format: 'HTML/CSS/JS',
      downloadsCount: 1680,
      description: 'Código-fonte limpo, rápido e responsivo para lançar o teu próprio blog monetizado com painel admin e área de downloads.',
      fileName: 'west-tech-kit-starter-pro.txt',
      fileContent: `LICENÇA PREMIUM DESBLOQUEADA — WEST /TECH\nKit Starter Blog + Loja Digital v1.2 PRO\n------------------------------------------------\nCódigo pronto para produção, documentação de deploy e templates de email.\n`
    },
    {
      id: 'dl-luts-cinema',
      title: 'Presença Cinema Mobile — Color Grading',
      category: 'Templates & Código',
      isPremium: true,
      priceUsd: 11,
      priceAoa: 9500,
      priceBrl: 59,
      version: 'v3.1 PRO',
      size: '95 MB',
      format: 'LUT / CUBE',
      downloadsCount: 2945,
      description: 'Perfis de cor desenhados para vídeo gravado em smartphone em condições reais de luz natural ou estúdio caseiro.',
      fileName: 'west-tech-luts-cinema-mobile-pro.txt',
      fileContent: `LICENÇA PREMIUM DESBLOQUEADA — WEST /TECH\nPresença Cinema Mobile v3.1 PRO\n------------------------------------------------\nPerfis compatíveis com DaVinci Resolve, Premiere Pro e CapCut.\n`
    }
  ],

  videos: [
    {
      id: 'vid-1',
      title: 'A verdade sobre montar uma workstation de IA local em 2026',
      views: '84K visualizações',
      duration: '18:42',
      date: 'Há 2 dias',
      image: 'assets/hero-ai.jpg',
      summary: 'Mostramos os testes de velocidade, consumo de energia, ruído e como substituir assinaturas mensais caras por processamento próprio.',
      url: 'https://www.youtube.com/@DionywestTech'
    },
    {
      id: 'vid-2',
      title: 'Tour completo pelo estúdio Dionywest Tech (Áudio, Luz e Câmara)',
      views: '129K visualizações',
      duration: '14:15',
      date: 'Há 1 semana',
      image: 'assets/youtube-studio.jpg',
      summary: 'Cada peça da nossa bancada explicada com dicas acessíveis para melhorares a qualidade dos teus vídeos ainda esta semana.',
      url: 'https://www.youtube.com/@DionywestTech'
    },
    {
      id: 'vid-3',
      title: '30 dias com o flagship em titânio: vale mesmo o investimento?',
      views: '96K visualizações',
      duration: '16:08',
      date: 'Há 2 semanas',
      image: 'assets/smartphone-review.jpg',
      summary: 'Testes cegos de câmara nocturna, vídeo estabilizado e bateria real de manhã à noite sem rodeios.',
      url: 'https://www.youtube.com/@DionywestTech'
    }
  ],

  upcoming: [
    {
      id: 'up-1',
      date: '27 DEZ',
      time: '18:00 (AO)',
      title: 'Comparativo brutal: 5 apps de IA gratuitos que superam versões pagas',
      subtitle: 'Estreia no YouTube + Pack de links e prompts no west /tech'
    },
    {
      id: 'up-2',
      date: '03 JAN',
      time: '18:00 (AO)',
      title: 'Como transformar o teu portátil antigo num servidor doméstico rápido',
      subtitle: 'Tutorial passo a passo + Script automático para download grátis'
    },
    {
      id: 'up-3',
      date: '10 JAN',
      time: '18:00 (AO)',
      title: 'Setup de programação portátil: trabalhar com leveza de qualquer lugar',
      subtitle: 'Review de periféricos compactos e power banks de alta potência'
    }
  ],

  notifications: [
    {
      id: 'notif-1',
      title: 'Novo artigo em destaque',
      body: 'IA Local 100% Offline: já podes ler o guia completo e baixar os comandos grátis.',
      time: 'Agora mesmo',
      unread: true,
      targetArticleId: 'art-ia-local-2026'
    },
    {
      id: 'notif-2',
      title: 'Pack Criador Pro atualizado',
      body: 'A versão v4.2 inclui 4 novos LUTs otimizados para gravação em baixa luz.',
      time: 'Há 3 horas',
      unread: true,
      targetView: 'premium'
    },
    {
      id: 'notif-3',
      title: 'Novo vídeo no Dionywest Tech',
      body: 'Tour completo pelo estúdio: descobre os bastidores da nossa iluminação e áudio.',
      time: 'Ontem',
      unread: false,
      targetView: 'channel'
    }
  ]
};
