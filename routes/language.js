const express = require('express');
const { protect, actionRateLimit } = require('../middleware/auth');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');
const { generateOTP } = require('../utils/helpers');

const router = express.Router();

// Supported languages
const supportedLanguages = {
    'en': { name: 'English', nativeName: 'English' },
    'es': { name: 'Spanish', nativeName: 'Español' },
    'hi': { name: 'Hindi', nativeName: 'हिन्दी' },
    'pt': { name: 'Portuguese', nativeName: 'Português' },
    'zh': { name: 'Chinese', nativeName: '中文' },
    'fr': { name: 'French', nativeName: 'Français' }
};

// Translation data (basic translations for demo)
const translations = {
    en: {
        welcome: 'Welcome to CampusConnect',
        dashboard: 'Dashboard',
        profile: 'Profile',
        posts: 'Posts',
        friends: 'Friends',
        internships: 'Internships',
        settings: 'Settings',
        logout: 'Logout',
        login: 'Login',
        register: 'Register',
        email: 'Email',
        password: 'Password',
        forgotPassword: 'Forgot Password',
        resetPassword: 'Reset Password',
        changePassword: 'Change Password',
        verifyEmail: 'Verify Email',
        resendOTP: 'Resend OTP',
        subscription: 'Subscription',
        payments: 'Payments',
        resume: 'Resume',
        generateResume: 'Generate Resume',
        uploadPhoto: 'Upload Photo',
        addPost: 'Add Post',
        likePost: 'Like Post',
        comment: 'Comment',
        share: 'Share',
        sendFriendRequest: 'Send Friend Request',
        acceptRequest: 'Accept Request',
        rejectRequest: 'Reject Request',
        searchUsers: 'Search Users',
        notifications: 'Notifications',
        privacyPolicy: 'Privacy Policy',
        termsOfService: 'Terms of Service',
        support: 'Support',
        about: 'About',
        contact: 'Contact'
    },
    es: {
        welcome: 'Bienvenido a CampusConnect',
        dashboard: 'Tablero',
        profile: 'Perfil',
        posts: 'Publicaciones',
        friends: 'Amigos',
        internships: 'Prácticas',
        settings: 'Configuraciones',
        logout: 'Cerrar sesión',
        login: 'Iniciar sesión',
        register: 'Registrarse',
        email: 'Correo electrónico',
        password: 'Contraseña',
        forgotPassword: 'Olvidé mi contraseña',
        resetPassword: 'Restablecer contraseña',
        changePassword: 'Cambiar contraseña',
        verifyEmail: 'Verificar correo',
        resendOTP: 'Reenviar OTP',
        subscription: 'Suscripción',
        payments: 'Pagos',
        resume: 'Currículum',
        generateResume: 'Generar currículum',
        uploadPhoto: 'Subir foto',
        addPost: 'Agregar publicación',
        likePost: 'Me gusta',
        comment: 'Comentario',
        share: 'Compartir',
        sendFriendRequest: 'Enviar solicitud de amistad',
        acceptRequest: 'Aceptar solicitud',
        rejectRequest: 'Rechazar solicitud',
        searchUsers: 'Buscar usuarios',
        notifications: 'Notificaciones',
        privacyPolicy: 'Política de privacidad',
        termsOfService: 'Términos de servicio',
        support: 'Soporte',
        about: 'Acerca de',
        contact: 'Contacto'
    },
    hi: {
        welcome: 'CampusConnect में आपका स्वागत है',
        dashboard: 'डैशबोर्ड',
        profile: 'प्रोफाइल',
        posts: 'पोस्ट',
        friends: 'दोस्त',
        internships: 'इंटर्नशिप',
        settings: 'सेटिंग्स',
        logout: 'लॉग आउट',
        login: 'लॉग इन',
        register: 'पंजीकरण',
        email: 'ईमेल',
        password: 'पासवर्ड',
        forgotPassword: 'पासवर्ड भूल गए',
        resetPassword: 'पासवर्ड रीसेट करें',
        changePassword: 'पासवर्ड बदलें',
        verifyEmail: 'ईमेल सत्यापित करें',
        resendOTP: 'OTP फिर से भेजें',
        subscription: 'सब्स्क्रिप्शन',
        payments: 'भुगतान',
        resume: 'रिज्यूमे',
        generateResume: 'रिज्यूमे बनाएं',
        uploadPhoto: 'फोटो अपलोड करें',
        addPost: 'पोस्ट जोड़ें',
        likePost: 'पसंद करें',
        comment: 'टिप्पणी',
        share: 'साझा करें',
        sendFriendRequest: 'मित्र अनुरोध भेजें',
        acceptRequest: 'अनुरोध स्वीकार करें',
        rejectRequest: 'अनुरोध अस्वीकार करें',
        searchUsers: 'उपयोगकर्ता खोजें',
        notifications: 'अधिसूचनाएं',
        privacyPolicy: 'गोपनीयता नीति',
        termsOfService: 'सेवा की शर्तें',
        support: 'सहायता',
        about: 'के बारे में',
        contact: 'संपर्क'
    },
    pt: {
        welcome: 'Bem-vindo ao CampusConnect',
        dashboard: 'Painel',
        profile: 'Perfil',
        posts: 'Publicações',
        friends: 'Amigos',
        internships: 'Estágios',
        settings: 'Configurações',
        logout: 'Sair',
        login: 'Entrar',
        register: 'Registrar',
        email: 'Email',
        password: 'Senha',
        forgotPassword: 'Esqueci minha senha',
        resetPassword: 'Redefinir senha',
        changePassword: 'Alterar senha',
        verifyEmail: 'Verificar email',
        resendOTP: 'Reenviar OTP',
        subscription: 'Assinatura',
        payments: 'Pagamentos',
        resume: 'Currículo',
        generateResume: 'Gerar currículo',
        uploadPhoto: 'Carregar foto',
        addPost: 'Adicionar publicação',
        likePost: 'Curtir',
        comment: 'Comentário',
        share: 'Compartilhar',
        sendFriendRequest: 'Enviar solicitação de amizade',
        acceptRequest: 'Aceitar solicitação',
        rejectRequest: 'Rejeitar solicitação',
        searchUsers: 'Pesquisar usuários',
        notifications: 'Notificações',
        privacyPolicy: 'Política de privacidade',
        termsOfService: 'Termos de serviço',
        support: 'Suporte',
        about: 'Sobre',
        contact: 'Contato'
    },
    zh: {
        welcome: '欢迎来到CampusConnect',
        dashboard: '仪表板',
        profile: '个人资料',
        posts: '帖子',
        friends: '朋友',
        internships: '实习',
        settings: '设置',
        logout: '登出',
        login: '登录',
        register: '注册',
        email: '邮箱',
        password: '密码',
        forgotPassword: '忘记密码',
        resetPassword: '重置密码',
        changePassword: '更改密码',
        verifyEmail: '验证邮箱',
        resendOTP: '重新发送验证码',
        subscription: '订阅',
        payments: '付款',
        resume: '简历',
        generateResume: '生成简历',
        uploadPhoto: '上传照片',
        addPost: '添加帖子',
        likePost: '点赞',
        comment: '评论',
        share: '分享',
        sendFriendRequest: '发送好友请求',
        acceptRequest: '接受请求',
        rejectRequest: '拒绝请求',
        searchUsers: '搜索用户',
        notifications: '通知',
        privacyPolicy: '隐私政策',
        termsOfService: '服务条款',
        support: '支持',
        about: '关于',
        contact: '联系'
    },
    fr: {
        welcome: 'Bienvenue sur CampusConnect',
        dashboard: 'Tableau de bord',
        profile: 'Profil',
        posts: 'Publications',
        friends: 'Amis',
        internships: 'Stages',
        settings: 'Paramètres',
        logout: 'Se déconnecter',
        login: 'Se connecter',
        register: "S'inscrire",
        email: 'Email',
        password: 'Mot de passe',
        forgotPassword: 'Mot de passe oublié',
        resetPassword: 'Réinitialiser le mot de passe',
        changePassword: 'Changer le mot de passe',
        verifyEmail: 'Vérifier email',
        resendOTP: 'Renvoyer OTP',
        subscription: 'Abonnement',
        payments: 'Paiements',
        resume: 'CV',
        generateResume: 'Générer CV',
        uploadPhoto: 'Télécharger photo',
        addPost: 'Ajouter publication',
        likePost: 'Aimer',
        comment: 'Commentaire',
        share: 'Partager',
        sendFriendRequest: "Envoyer demande d'ami",
        acceptRequest: 'Accepter demande',
        rejectRequest: 'Rejeter demande',
        searchUsers: 'Rechercher utilisateurs',
        notifications: 'Notifications',
        privacyPolicy: 'Politique de confidentialité',
        termsOfService: 'Conditions de service',
        support: 'Support',
        about: 'À propos',
        contact: 'Contact'
    }
};

// @desc    Get supported languages
// @route   GET /api/language/supported
// @access  Public
router.get('/supported', (req, res) => {
    try {
        const languages = Object.entries(supportedLanguages).map(([code, details]) => ({
            code,
            ...details
        }));

        res.status(200).json({
            success: true,
            count: languages.length,
            languages
        });
    } catch (error) {
        console.error('Get supported languages error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching supported languages'
        });
    }
});

// @desc    Get translations for a language
// @route   GET /api/language/translations/:langCode
// @access  Public
router.get('/translations/:langCode', (req, res) => {
    try {
        const { langCode } = req.params;

        if (!supportedLanguages[langCode]) {
            return res.status(400).json({
                success: false,
                message: 'Unsupported language code'
            });
        }

        const langTranslations = translations[langCode] || translations.en;

        res.status(200).json({
            success: true,
            language: {
                code: langCode,
                ...supportedLanguages[langCode]
            },
            translations: langTranslations
        });
    } catch (error) {
        console.error('Get translations error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching translations'
        });
    }
});

// @desc    Request language change (with OTP for French)
// @route   POST /api/language/change-request
// @access  Private
router.post('/change-request', 
    protect, 
    actionRateLimit('language-change', 5, 15 * 60 * 1000),
    async (req, res) => {
        try {
            const { language } = req.body;
            const user = req.user;

            if (!language || !supportedLanguages[language]) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid language code provided'
                });
            }

            // Special verification required for French
            if (language === 'fr') {
                // Generate OTP for French language verification
                const otp = generateOTP();
                const otpExpires = new Date(Date.now() + process.env.OTP_EXPIRE_TIME * 60 * 1000);

                user.otpVerification = {
                    otp,
                    otpExpires,
                    attempts: 0,
                    purpose: 'language_change_french',
                    pendingLanguage: language
                };

                await user.save();

                // Send French language verification email
                try {
                    await sendEmail({
                        to: user.email,
                        subject: 'Vérification de changement de langue - CampusConnect',
                        template: 'languageVerification',
                        data: {
                            name: user.name,
                            otp,
                            language: 'Français',
                            message: `Bonjour ${user.name}, vous avez demandé de changer votre langue en Français. Veuillez utiliser ce code OTP pour vérifier votre adresse email.`
                        }
                    });

                    res.status(200).json({
                        success: true,
                        message: 'OTP de vérification envoyé à votre email pour le changement en Français',
                        requiresVerification: true,
                        language: 'fr'
                    });
                } catch (emailError) {
                    console.error('French verification email error:', emailError);
                    return res.status(500).json({
                        success: false,
                        message: 'Error sending verification email for French language change'
                    });
                }
            } else {
                // Direct language change for other languages
                user.preferredLanguage = language;
                user.languageVerified = true;
                await user.save();

                res.status(200).json({
                    success: true,
                    message: `Language successfully changed to ${supportedLanguages[language].name}`,
                    currentLanguage: language,
                    translations: translations[language]
                });
            }

        } catch (error) {
            console.error('Language change request error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error while processing language change request'
            });
        }
    }
);

// @desc    Verify language change OTP (for French)
// @route   POST /api/language/verify-change
// @access  Private
router.post('/verify-change', protect, async (req, res) => {
    try {
        const { otp } = req.body;
        const user = req.user;

        if (!otp) {
            return res.status(400).json({
                success: false,
                message: 'Please provide OTP'
            });
        }

        // Check if OTP verification exists and is for language change
        if (!user.otpVerification || user.otpVerification.purpose !== 'language_change_french') {
            return res.status(400).json({
                success: false,
                message: 'No pending language change verification found'
            });
        }

        // Check OTP attempts
        if (user.otpVerification.attempts >= 3) {
            user.otpVerification = undefined;
            await user.save();
            
            return res.status(429).json({
                success: false,
                message: 'Trop de tentatives OTP. Veuillez demander un nouveau changement de langue.'
            });
        }

        // Verify OTP
        if (user.otpVerification.otp !== otp || new Date() > user.otpVerification.otpExpires) {
            user.otpVerification.attempts += 1;
            await user.save();
            
            return res.status(401).json({
                success: false,
                message: 'OTP invalide ou expiré',
                attemptsLeft: 3 - user.otpVerification.attempts
            });
        }

        // OTP verified, change language
        const newLanguage = user.otpVerification.pendingLanguage;
        user.preferredLanguage = newLanguage;
        user.languageVerified = true;
        user.otpVerification = undefined; // Clear verification data

        await user.save();

        // Send confirmation email in French
        try {
            await sendEmail({
                to: user.email,
                subject: 'Langue changée avec succès - CampusConnect',
                template: 'languageChangeSuccess',
                data: {
                    name: user.name,
                    language: 'Français',
                    message: `Bonjour ${user.name}, votre langue a été changée avec succès en Français.`
                }
            });
        } catch (emailError) {
            console.error('Language change success email error:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Langue changée avec succès en Français!',
            currentLanguage: newLanguage,
            translations: translations[newLanguage]
        });

    } catch (error) {
        console.error('Verify language change error:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur lors de la vérification du changement de langue'
        });
    }
});

// @desc    Get current user language
// @route   GET /api/language/current
// @access  Private
router.get('/current', protect, async (req, res) => {
    try {
        const user = req.user;
        const currentLanguage = user.preferredLanguage || 'en';

        res.status(200).json({
            success: true,
            currentLanguage,
            languageInfo: supportedLanguages[currentLanguage],
            isVerified: user.languageVerified,
            translations: translations[currentLanguage]
        });
    } catch (error) {
        console.error('Get current language error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching current language'
        });
    }
});

// @desc    Reset language to English
// @route   POST /api/language/reset
// @access  Private
router.post('/reset', protect, async (req, res) => {
    try {
        const user = req.user;
        
        user.preferredLanguage = 'en';
        user.languageVerified = true;
        
        // Clear any pending language verification
        if (user.otpVerification && user.otpVerification.purpose === 'language_change_french') {
            user.otpVerification = undefined;
        }
        
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Language reset to English successfully',
            currentLanguage: 'en',
            translations: translations.en
        });
    } catch (error) {
        console.error('Reset language error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while resetting language'
        });
    }
});

// @desc    Get language statistics
// @route   GET /api/language/statistics
// @access  Private (Admin only)
router.get('/statistics', protect, async (req, res) => {
    try {
        // This could be restricted to admin users
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin privileges required.'
            });
        }

        // Get language usage statistics
        const languageStats = await User.aggregate([
            {
                $group: {
                    _id: '$preferredLanguage',
                    count: { $sum: 1 },
                    verified: { $sum: { $cond: ['$languageVerified', 1, 0] } }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        const totalUsers = await User.countDocuments();

        const formattedStats = languageStats.map(stat => ({
            language: stat._id || 'en',
            languageInfo: supportedLanguages[stat._id || 'en'],
            userCount: stat.count,
            verifiedCount: stat.verified,
            percentage: ((stat.count / totalUsers) * 100).toFixed(2)
        }));

        res.status(200).json({
            success: true,
            totalUsers,
            languageStatistics: formattedStats
        });

    } catch (error) {
        console.error('Get language statistics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching language statistics'
        });
    }
});

module.exports = router;