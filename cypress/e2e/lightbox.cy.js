describe("Lightbox - tests fonctionnels Cypress", () => {
  const selectors = {
    preview: "div.relative.w-64.cursor-pointer.shadow-md",
    previewImage: "div.relative.w-64.cursor-pointer.shadow-md > img",
    overlay: '[x-show="isOverlayVisible"]',
    backdrop: '[x-show="isLightboxVisible"]',
    lightbox: "#lightbox",

    likeButton: '#lightbox [title="Like"]',
    dislikeButton: '#lightbox [title="Dislike"]',
    lightboxLikesCount: '#lightbox [x-text="likesCount"]',
    overlayLikesCount: '[x-show="isOverlayVisible"] [x-text="likesCount"]',

    commentInput: '#lightbox input[name="comment"]',
    publishButton: '#lightbox button[type="submit"]',
    commentsToggle: '#lightbox [x-text="displayCommentText()"]',
    commentsContainer: '#lightbox [x-show="isCommentsVisible"]',
    overlayCommentsCount:
      '[x-show="isOverlayVisible"] [x-text="commentsCount()"]',
    deleteCommentButtons: '#lightbox [title="Supprimer le commentaire"]',
  };

  const openLightbox = () => {
    cy.get(selectors.previewImage).click();
    cy.get(selectors.lightbox).should("be.visible");
  };

  const closeLightboxByClickingOutside = () => {
    // Le point (5, 5) se trouve dans le fond sombre,
    // en dehors de la lightbox.
    cy.get(selectors.backdrop).click(5, 5, { force: true });
    cy.get(selectors.lightbox).should("not.be.visible");
  };

  const publishComment = (comment) => {
    cy.get(selectors.commentInput).clear().type(comment);

    cy.get(selectors.publishButton).should("not.be.disabled").click();

    cy.get(selectors.commentInput).should("have.value", "");
  };

  beforeEach(() => {
    // Modifiez "/" si la page se trouve sur une autre route.
    cy.visit("/lightbox.html");

    cy.get('[x-data="lightbox()"]', {
      timeout: 10000,
    }).should("exist");

    cy.get(selectors.lightbox).should("not.be.visible");
  });

  it("1. ouvre la lightbox au clic sur l’image", () => {
    cy.get(selectors.lightbox).should("not.be.visible");

    cy.get(selectors.previewImage).click();

    cy.get(selectors.lightbox).should("be.visible");
    cy.get("body").should("have.css", "overflow", "hidden");
  });

  it("2. ferme la lightbox au clic en dehors de la lightbox", () => {
    openLightbox();

    closeLightboxByClickingOutside();

    cy.get("body").should("have.css", "overflow", "visible");
  });

  it("3. ajoute la mention J’aime et met à jour les compteurs", () => {
    openLightbox();

    cy.get(selectors.lightboxLikesCount).should("have.text", "0");

    cy.get(selectors.likeButton)
  .scrollIntoView()
  .should("be.visible")
  .click();

    // Vérification du compteur dans la lightbox.
    cy.get(selectors.lightboxLikesCount).should("have.text", "1");

    cy.get(selectors.dislikeButton).should("be.visible");

    cy.get(selectors.likeButton).should("not.be.visible");

    // Vérification du compteur dans l’overlay.
    closeLightboxByClickingOutside();

    cy.get(selectors.preview).trigger("mouseover");

    cy.get(selectors.overlay).should("be.visible");

    cy.get(selectors.overlayLikesCount).should("have.text", "1");
  });

  it("4. supprime la mention J’aime et met à jour les compteurs", () => {
    openLightbox();

    cy.get(selectors.likeButton).click();

    cy.get(selectors.lightboxLikesCount).should("have.text", "1");

    cy.get(selectors.dislikeButton).should("be.visible").click();

    // Vérification dans la lightbox.
    cy.get(selectors.lightboxLikesCount).should("have.text", "0");

    cy.get(selectors.likeButton).should("be.visible");

    cy.get(selectors.dislikeButton).should("not.be.visible");

    // Vérification dans l’overlay.
    closeLightboxByClickingOutside();

    cy.get(selectors.preview).trigger("mouseover");

    cy.get(selectors.overlay).should("be.visible");

    cy.get(selectors.overlayLikesCount).should("have.text", "0");
  });

  it('5. ajoute le commentaire "Cypress is awesome!"', () => {
    openLightbox();

    publishComment("Cypress is awesome!");

    cy.get(selectors.commentsContainer)
      .should("be.visible")
      .and("contain.text", "Cypress is awesome!")
      .and("contain.text", "johndoe");

    cy.get(selectors.commentsToggle).should("have.text", "Hide 1 comment");
  });

  it("6. empêche la publication d’un commentaire vide", () => {
    openLightbox();

    cy.get(selectors.commentInput).should("have.value", "");

    cy.get(selectors.publishButton).should("be.disabled");

    // Vérifie que le bouton reste désactivé
    // après avoir effacé le contenu.
    cy.get(selectors.commentInput).type("Texte temporaire").clear();

    cy.get(selectors.publishButton).should("be.disabled");

    cy.get(selectors.deleteCommentButtons).should("have.length", 0);
  });

  it("7. cache et réaffiche les commentaires", () => {
    openLightbox();

    publishComment("Commentaire à cacher");

    cy.get(selectors.commentsContainer)
      .should("be.visible")
      .and("contain.text", "Commentaire à cacher");

    cy.get(selectors.commentsToggle)
      .should("have.text", "Hide 1 comment")
      .click();

    cy.get(selectors.commentsContainer).should("not.be.visible");

    cy.get(selectors.commentsToggle).should("have.text", "Show 1 comment");

    cy.get(selectors.commentsToggle).click();

    cy.get(selectors.commentsContainer).should("be.visible");
  });

  it("8. met à jour les compteurs de commentaires dans la lightbox et l’overlay", () => {
    openLightbox();

    publishComment("Premier commentaire");

    cy.get(selectors.commentsToggle).should("have.text", "Hide 1 comment");

    publishComment("Deuxième commentaire");

    cy.get(selectors.commentsToggle).should("have.text", "Hide 2 comments");

    // Vérification du compteur dans l’overlay.
    closeLightboxByClickingOutside();

    cy.get(selectors.preview).trigger("mouseover");

    cy.get(selectors.overlay).should("be.visible");

    cy.get(selectors.overlayCommentsCount).should("have.text", "2");
  });

  it("9. affiche correctement le singulier et le pluriel", () => {
    openLightbox();

    publishComment("Un seul commentaire");

    // Singulier.
    cy.get(selectors.commentsToggle).should("have.text", "Hide 1 comment");

    publishComment("Deuxième commentaire");

    // Pluriel.
    cy.get(selectors.commentsToggle).should("have.text", "Hide 2 comments");

    cy.get(selectors.commentsToggle).click();

    cy.get(selectors.commentsToggle).should("have.text", "Show 2 comments");
  });

  it("10. supprime uniquement le deuxième commentaire parmi trois commentaires", () => {
    openLightbox();

    publishComment("Premier commentaire");
    publishComment("Deuxième commentaire");
    publishComment("Troisième commentaire");

    cy.get(selectors.deleteCommentButtons).should("have.length", 3);

    // eq(1) sélectionne le deuxième bouton de suppression,
    // car les index commencent à zéro.
    cy.get(selectors.deleteCommentButtons).eq(1).scrollIntoView().click();

    cy.get(selectors.commentsContainer)
      .should("contain.text", "Premier commentaire")
      .and("contain.text", "Troisième commentaire")
      .and("not.contain.text", "Deuxième commentaire");

    cy.get(selectors.deleteCommentButtons).should("have.length", 2);

    cy.get(selectors.commentsToggle).should("have.text", "Hide 2 comments");
  });
});
