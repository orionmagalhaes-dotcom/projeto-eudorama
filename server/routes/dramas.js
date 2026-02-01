const router = require('express').Router();
const doramogo = require('../scrapers/doramogo');
const doramasflix = require('../scrapers/doramasflix');

router.get('/home', async (req, res) => {
    try {
        const [dmData, dfData] = await Promise.all([
            doramogo.getHome(),
            doramasflix.getHome()
        ]);

        res.json({
            featured: [...dmData.featured, ...dfData.featured].sort(() => 0.5 - Math.random()).slice(0, 10),
            recent: [...dmData.recent, ...dfData.recent].slice(0, 20)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erro ao buscar dados' });
    }
});

router.get('/details/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let details;
        if (id.startsWith('df-')) {
            details = await doramasflix.getDetails(id);
        } else {
            details = await doramogo.getDetails(id);
        }
        res.json(details);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erro ao buscar detalhes' });
    }
});

router.get('/watch/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let data;
        if (id.startsWith('df-')) {
            data = await doramasflix.getEpisode(id);
        } else {
            data = await doramogo.getEpisode(id);
        }
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: 'Erro ao buscar episódio' });
    }
});

router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        const data = await doramogo.search(q);
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: 'Erro na busca' });
    }
});

module.exports = router;
