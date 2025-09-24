import { Injectable } from '@nestjs/common';

@Injectable()
export class SimpleI18nService {
  private translations = {
    en: {
      common: {
        success: 'Success',
        error: 'Error',
        loading: 'Loading...',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        create: 'Create',
        update: 'Update',
        search: 'Search',
        filter: 'Filter',
        sort: 'Sort',
        export: 'Export',
        import: 'Import',
        back: 'Back',
        next: 'Next',
        previous: 'Previous',
        submit: 'Submit',
        reset: 'Reset',
        confirm: 'Confirm',
        yes: 'Yes',
        no: 'No',
        ok: 'OK',
        close: 'Close'
      },
      auth: {
        login: 'Login',
        logout: 'Logout',
        register: 'Register',
        loginSuccess: 'Login successful',
        loginFailed: 'Login failed',
        invalidCredentials: 'Invalid credentials',
        unauthorized: 'Unauthorized access',
        forbidden: 'Access forbidden'
      },
      events: {
        event: 'Event',
        events: 'Events',
        eventCreated: 'Event created successfully',
        eventUpdated: 'Event updated successfully',
        eventDeleted: 'Event deleted successfully',
        eventNotFound: 'Event not found',
        eventInactive: 'Event is inactive',
        eventExpired: 'Event has expired',
        eventNotStarted: 'Event has not started yet',
        eventEnded: 'Event has ended'
      },
      voting: {
        vote: 'Vote',
        votes: 'Votes',
        voting: 'Voting',
        voteSuccess: 'Vote submitted successfully',
        voteFailed: 'Vote submission failed',
        alreadyVoted: 'You have already voted',
        votingNotStarted: 'Voting has not started yet',
        votingEnded: 'Voting has ended',
        votingClosed: 'Voting is closed',
        invalidVote: 'Invalid vote',
        voteNotFound: 'Vote not found',
        votingResults: 'Voting Results',
        totalVotes: 'Total Votes',
        winner: 'Winner',
        tie: 'Tie',
        noVotes: 'No votes yet',
        votingInProgress: 'Voting in progress'
      },
      qrCode: {
        qrCode: 'QR Code',
        qrCodes: 'QR Codes',
        generateQRCode: 'Generate QR Code',
        qrCodeGenerated: 'QR Code generated successfully',
        qrCodeFailed: 'QR Code generation failed',
        qrCodeInvalid: 'Invalid QR Code',
        qrCodeExpired: 'QR Code has expired',
        qrCodeValid: 'QR Code is valid',
        qrCodeExpiresIn: 'QR Code expires in {hours} hours',
        qrCodeExpiredAt: 'QR Code expires at {date}',
        qrCodeRemainingTime: 'Remaining time: {time}',
        qrCodeValidationFailed: 'QR Code validation failed',
        qrCodeNotFound: 'QR Code not found',
        qrCodeDownload: 'Download QR Code',
        qrCodePrint: 'Print QR Code',
        qrCodeShare: 'Share QR Code',
        qrCodeCopy: 'Copy QR Code'
      },
      errors: {
        serverError: 'Internal server error',
        networkError: 'Network error',
        timeoutError: 'Request timeout',
        validationError: 'Validation error',
        notFound: 'Resource not found',
        badRequest: 'Bad request',
        conflict: 'Resource conflict',
        tooManyRequests: 'Too many requests',
        serviceUnavailable: 'Service unavailable',
        maintenanceMode: 'System under maintenance',
        databaseError: 'Database error',
        permissionDenied: 'Permission denied',
        invalidInput: 'Invalid input',
        requiredField: 'This field is required'
      }
    },
    es: {
      common: {
        success: 'Éxito',
        error: 'Error',
        loading: 'Cargando...',
        save: 'Guardar',
        cancel: 'Cancelar',
        delete: 'Eliminar',
        edit: 'Editar',
        create: 'Crear',
        update: 'Actualizar',
        search: 'Buscar',
        filter: 'Filtrar',
        sort: 'Ordenar',
        export: 'Exportar',
        import: 'Importar',
        back: 'Atrás',
        next: 'Siguiente',
        previous: 'Anterior',
        submit: 'Enviar',
        reset: 'Restablecer',
        confirm: 'Confirmar',
        yes: 'Sí',
        no: 'No',
        ok: 'OK',
        close: 'Cerrar'
      },
      auth: {
        login: 'Iniciar Sesión',
        logout: 'Cerrar Sesión',
        register: 'Registrarse',
        loginSuccess: 'Inicio de sesión exitoso',
        loginFailed: 'Error en el inicio de sesión',
        invalidCredentials: 'Credenciales inválidas',
        unauthorized: 'Acceso no autorizado',
        forbidden: 'Acceso prohibido'
      },
      events: {
        event: 'Evento',
        events: 'Eventos',
        eventCreated: 'Evento creado exitosamente',
        eventUpdated: 'Evento actualizado exitosamente',
        eventDeleted: 'Evento eliminado exitosamente',
        eventNotFound: 'Evento no encontrado',
        eventInactive: 'El evento está inactivo',
        eventExpired: 'El evento ha expirado',
        eventNotStarted: 'El evento no ha comenzado',
        eventEnded: 'El evento ha terminado'
      },
      voting: {
        vote: 'Voto',
        votes: 'Votos',
        voting: 'Votación',
        voteSuccess: 'Voto enviado exitosamente',
        voteFailed: 'Error al enviar el voto',
        alreadyVoted: 'Ya has votado',
        votingNotStarted: 'La votación no ha comenzado',
        votingEnded: 'La votación ha terminado',
        votingClosed: 'La votación está cerrada',
        invalidVote: 'Voto inválido',
        voteNotFound: 'Voto no encontrado',
        votingResults: 'Resultados de Votación',
        totalVotes: 'Total de Votos',
        winner: 'Ganador',
        tie: 'Empate',
        noVotes: 'Aún no hay votos',
        votingInProgress: 'Votación en progreso'
      },
      qrCode: {
        qrCode: 'Código QR',
        qrCodes: 'Códigos QR',
        generateQRCode: 'Generar Código QR',
        qrCodeGenerated: 'Código QR generado exitosamente',
        qrCodeFailed: 'Error al generar código QR',
        qrCodeInvalid: 'Código QR inválido',
        qrCodeExpired: 'El código QR ha expirado',
        qrCodeValid: 'El código QR es válido',
        qrCodeExpiresIn: 'El código QR expira en {hours} horas',
        qrCodeExpiredAt: 'El código QR expira el {date}',
        qrCodeRemainingTime: 'Tiempo restante: {time}',
        qrCodeValidationFailed: 'Error en la validación del código QR',
        qrCodeNotFound: 'Código QR no encontrado',
        qrCodeDownload: 'Descargar Código QR',
        qrCodePrint: 'Imprimir Código QR',
        qrCodeShare: 'Compartir Código QR',
        qrCodeCopy: 'Copiar Código QR'
      },
      errors: {
        serverError: 'Error interno del servidor',
        networkError: 'Error de red',
        timeoutError: 'Tiempo de espera agotado',
        validationError: 'Error de validación',
        notFound: 'Recurso no encontrado',
        badRequest: 'Solicitud incorrecta',
        conflict: 'Conflicto de recurso',
        tooManyRequests: 'Demasiadas solicitudes',
        serviceUnavailable: 'Servicio no disponible',
        maintenanceMode: 'Sistema en mantenimiento',
        databaseError: 'Error de base de datos',
        permissionDenied: 'Permiso denegado',
        invalidInput: 'Entrada inválida',
        requiredField: 'Este campo es requerido'
      }
    },
    fr: {
      common: {
        success: 'Succès',
        error: 'Erreur',
        loading: 'Chargement...',
        save: 'Sauvegarder',
        cancel: 'Annuler',
        delete: 'Supprimer',
        edit: 'Modifier',
        create: 'Créer',
        update: 'Mettre à jour',
        search: 'Rechercher',
        filter: 'Filtrer',
        sort: 'Trier',
        export: 'Exporter',
        import: 'Importer',
        back: 'Retour',
        next: 'Suivant',
        previous: 'Précédent',
        submit: 'Soumettre',
        reset: 'Réinitialiser',
        confirm: 'Confirmer',
        yes: 'Oui',
        no: 'Non',
        ok: 'OK',
        close: 'Fermer'
      },
      auth: {
        login: 'Se connecter',
        logout: 'Se déconnecter',
        register: "S'inscrire",
        loginSuccess: 'Connexion réussie',
        loginFailed: 'Échec de la connexion',
        invalidCredentials: 'Identifiants invalides',
        unauthorized: 'Accès non autorisé',
        forbidden: 'Accès interdit'
      },
      events: {
        event: 'Événement',
        events: 'Événements',
        eventCreated: 'Événement créé avec succès',
        eventUpdated: 'Événement mis à jour avec succès',
        eventDeleted: 'Événement supprimé avec succès',
        eventNotFound: 'Événement non trouvé',
        eventInactive: "L'événement est inactif",
        eventExpired: "L'événement a expiré",
        eventNotStarted: "L'événement n'a pas encore commencé",
        eventEnded: "L'événement s'est terminé"
      },
      voting: {
        vote: 'Vote',
        votes: 'Votes',
        voting: 'Vote',
        voteSuccess: 'Vote soumis avec succès',
        voteFailed: 'Échec de la soumission du vote',
        alreadyVoted: 'Vous avez déjà voté',
        votingNotStarted: 'Le vote n\'a pas encore commencé',
        votingEnded: 'Le vote s\'est terminé',
        votingClosed: 'Le vote est fermé',
        invalidVote: 'Vote invalide',
        voteNotFound: 'Vote non trouvé',
        votingResults: 'Résultats du vote',
        totalVotes: 'Total des votes',
        winner: 'Gagnant',
        tie: 'Égalité',
        noVotes: 'Aucun vote pour le moment',
        votingInProgress: 'Vote en cours'
      },
      qrCode: {
        qrCode: 'Code QR',
        qrCodes: 'Codes QR',
        generateQRCode: 'Générer un code QR',
        qrCodeGenerated: 'Code QR généré avec succès',
        qrCodeFailed: 'Échec de la génération du code QR',
        qrCodeInvalid: 'Code QR invalide',
        qrCodeExpired: 'Le code QR a expiré',
        qrCodeValid: 'Le code QR est valide',
        qrCodeExpiresIn: 'Le code QR expire dans {hours} heures',
        qrCodeExpiredAt: 'Le code QR expire le {date}',
        qrCodeRemainingTime: 'Temps restant : {time}',
        qrCodeValidationFailed: 'Échec de la validation du code QR',
        qrCodeNotFound: 'Code QR non trouvé',
        qrCodeDownload: 'Télécharger le code QR',
        qrCodePrint: 'Imprimer le code QR',
        qrCodeShare: 'Partager le code QR',
        qrCodeCopy: 'Copier le code QR'
      },
      errors: {
        serverError: 'Erreur interne du serveur',
        networkError: 'Erreur réseau',
        timeoutError: 'Délai d\'attente dépassé',
        validationError: 'Erreur de validation',
        notFound: 'Ressource non trouvée',
        badRequest: 'Mauvaise requête',
        conflict: 'Conflit de ressource',
        tooManyRequests: 'Trop de requêtes',
        serviceUnavailable: 'Service indisponible',
        maintenanceMode: 'Système en maintenance',
        databaseError: 'Erreur de base de données',
        permissionDenied: 'Permission refusée',
        invalidInput: 'Entrée invalide',
        requiredField: 'Ce champ est requis'
      }
    }
  };

  getAvailableLanguages(): string[] {
    return ['en', 'es', 'fr'];
  }

  getDefaultLanguage(): string {
    return 'en';
  }

  translate(key: string, args: any = {}, lang: string = 'en'): string {
    const language = this.translations[lang] || this.translations['en'];
    const keys = key.split('.');
    let translation = language;
    
    for (const k of keys) {
      translation = translation?.[k];
      if (!translation) {
        return key; // Return key if translation not found
      }
    }

    // Replace placeholders
    if (typeof translation === 'string') {
      return translation.replace(/\{(\w+)\}/g, (match, placeholder) => {
        return args[placeholder] || match;
      });
    }

    return key;
  }

  getSuccessResponse(messageKey: string, data?: any, args?: any, lang?: string) {
    return {
      success: true,
      message: this.translate(messageKey, args, lang),
      data,
    };
  }

  getErrorResponse(messageKey: string, data?: any, args?: any, lang?: string) {
    return {
      success: false,
      message: this.translate(messageKey, args, lang),
      data,
    };
  }

  // Convenience methods for different message types
  getEventMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`events.${key}`, args, lang);
  }

  getVotingMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`voting.${key}`, args, lang);
  }

  getQRCodeMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`qrCode.${key}`, args, lang);
  }

  getAuthMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`auth.${key}`, args, lang);
  }

  getCommonMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`common.${key}`, args, lang);
  }

  getErrorMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`errors.${key}`, args, lang);
  }
}

