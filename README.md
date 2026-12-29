# JobBoard AWD

Saber Filali · Atelier de développement distribué

Cette branche conserve le socle Java et Eureka. Pour exécuter un atelier, choisir sa branche et suivre son README.

- [Chapitre 2 · Exploration REST et relevés HTTP](https://github.com/saberfilali/JobBoard-AWD/tree/chapter-02)
- [Chapitre 3 · Conception des microservices](https://github.com/saberfilali/JobBoard-AWD/tree/chapter-03)
- [Chapitre 4 · Eureka et Actuator](https://github.com/saberfilali/JobBoard-AWD/tree/chapter-04)
- [Chapitre 5 · Gateway et Swagger](https://github.com/saberfilali/JobBoard-AWD/tree/chapter-05)
- [Chapitre 6 · RabbitMQ](https://github.com/saberfilali/JobBoard-AWD/tree/chapter-06)
- [Chapitre 7 · Keycloak](https://github.com/saberfilali/JobBoard-AWD/tree/chapter-07)
- [Chapitre 8 · Docker Compose](https://github.com/saberfilali/JobBoard-AWD/tree/chapter-08)

## Démonstration Docker

Depuis la racine, lancer **docker compose up -d --build --wait** puis ouvrir [Swagger](http://localhost:18080/swagger-ui/index.html). Base MySQL de démonstration dans un volume anonyme. Pour arrêter, utiliser **docker compose down**. Les chapitres 2 et 3 conservent le monolithe étudié en cours.

Contrôle Docker sur une base neuve — GET /api/jobs a renvoyé les cinq offres de démonstration.
