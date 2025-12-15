const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const PDFDocument = require('pdfkit');
const Razorpay = require('razorpay');
const { protect, verifyEmail, checkSubscription } = require('../middleware/auth');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');
const { generateOTP, formatCurrency } = require('../utils/helpers');

const router = express.Router();

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Configure multer for profile photo upload
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed for profile photo'), false);
        }
    }
});

// Upload to Cloudinary
const uploadToCloudinary = (buffer, filename) => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream({
            resource_type: 'image',
            public_id: `campusconnect/resumes/${filename}`,
            transformation: [
                { width: 300, height: 300, crop: 'fill', gravity: 'face' },
                { quality: 'auto', fetch_format: 'auto' }
            ]
        }, (error, result) => {
            if (error) {
                reject(error);
            } else {
                resolve({
                    url: result.secure_url,
                    public_id: result.public_id
                });
            }
        }).end(buffer);
    });
};

// Generate PDF resume
const generateResumePDF = async (userData) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50 });
            const buffers = [];
            
            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });

            // Header
            doc.fontSize(24).fillColor('#2c3e50').text(userData.name, { align: 'center' });
            doc.fontSize(12).fillColor('#7f8c8d');
            
            if (userData.email) {
                doc.text(`Email: ${userData.email}`, { align: 'center' });
            }
            if (userData.phone) {
                doc.text(`Phone: ${userData.phone}`, { align: 'center' });
            }
            if (userData.address) {
                doc.text(`Address: ${userData.address}`, { align: 'center' });
            }
            
            doc.moveDown(2);

            // Professional Summary
            if (userData.bio) {
                doc.fontSize(16).fillColor('#2c3e50').text('Professional Summary', { underline: true });
                doc.moveDown(0.5);
                doc.fontSize(11).fillColor('#34495e').text(userData.bio);
                doc.moveDown(1);
            }

            // Education
            doc.fontSize(16).fillColor('#2c3e50').text('Education', { underline: true });
            doc.moveDown(0.5);
            doc.fontSize(11).fillColor('#34495e');
            
            if (userData.qualification) {
                doc.text(`Qualification: ${userData.qualification}`);
            }
            if (userData.university) {
                doc.text(`University: ${userData.university}`);
            }
            if (userData.course) {
                doc.text(`Course: ${userData.course}`);
            }
            if (userData.yearOfStudy) {
                doc.text(`Year of Study: ${userData.yearOfStudy}`);
            }
            
            doc.moveDown(1);

            // Experience
            if (userData.experience) {
                doc.fontSize(16).fillColor('#2c3e50').text('Experience', { underline: true });
                doc.moveDown(0.5);
                doc.fontSize(11).fillColor('#34495e').text(userData.experience);
                doc.moveDown(1);
            }

            // Skills
            if (userData.skills && userData.skills.length > 0) {
                doc.fontSize(16).fillColor('#2c3e50').text('Skills', { underline: true });
                doc.moveDown(0.5);
                doc.fontSize(11).fillColor('#34495e');
                
                userData.skills.forEach((skill, index) => {
                    if (index % 3 === 0 && index !== 0) {
                        doc.moveDown(0.3);
                    }
                    doc.text(`• ${skill}`, { continued: index % 3 !== 2 });
                    if (index % 3 !== 2) {
                        doc.text('    ', { continued: true });
                    }
                });
                
                doc.moveDown(1);
            }

            // Personal Information
            doc.fontSize(16).fillColor('#2c3e50').text('Personal Information', { underline: true });
            doc.moveDown(0.5);
            doc.fontSize(11).fillColor('#34495e');
            
            if (userData.dateOfBirth) {
                const age = new Date().getFullYear() - new Date(userData.dateOfBirth).getFullYear();
                doc.text(`Date of Birth: ${new Date(userData.dateOfBirth).toLocaleDateString('en-IN')} (Age: ${age})`);
            }

            // Footer
            doc.moveDown(2);
            doc.fontSize(8).fillColor('#95a5a6').text(
                `Resume generated on ${new Date().toLocaleDateString('en-IN')} via CampusConnect`,
                { align: 'center' }
            );

            doc.end();
        } catch (error) {
            reject(error);
        }
    });
};

// @desc    Request resume generation OTP
// @route   POST /api/resume/request-otp
// @access  Private (Premium only)
router.post('/request-otp', protect, verifyEmail, checkSubscription('bronze'), async (req, res) => {
    try {
        const user = req.user;

        // Generate OTP
        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + process.env.OTP_EXPIRE_TIME * 60 * 1000);

        user.otpVerification = {
            otp,
            otpExpires,
            attempts: 0,
            purpose: 'resume_generation'
        };

        await user.save();

        // Send OTP email
        try {
            await sendEmail({
                to: user.email,
                subject: 'Resume Generation OTP - CampusConnect',
                template: 'resumeOTP',
                data: {
                    name: user.name,
                    otp,
                    amount: process.env.RESUME_PRICE || 50
                }
            });

            res.status(200).json({
                success: true,
                message: 'OTP sent to your email for resume generation verification',
                amount: process.env.RESUME_PRICE || 50,
                formattedAmount: formatCurrency(process.env.RESUME_PRICE || 50)
            });
        } catch (emailError) {
            console.error('OTP email error:', emailError);
            res.status(500).json({
                success: false,
                message: 'Error sending OTP email'
            });
        }

    } catch (error) {
        console.error('Request OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while requesting OTP'
        });
    }
});

// @desc    Verify OTP and create payment order for resume
// @route   POST /api/resume/verify-otp
// @access  Private
router.post('/verify-otp', protect, async (req, res) => {
    try {
        const { otp } = req.body;
        const user = req.user;

        if (!otp) {
            return res.status(400).json({
                success: false,
                message: 'Please provide OTP'
            });
        }

        // Check if OTP verification exists and is for resume generation
        if (!user.otpVerification || user.otpVerification.purpose !== 'resume_generation') {
            return res.status(400).json({
                success: false,
                message: 'No OTP verification found for resume generation'
            });
        }

        // Check OTP attempts
        if (user.otpVerification.attempts >= 3) {
            user.otpVerification = undefined;
            await user.save();
            
            return res.status(429).json({
                success: false,
                message: 'Too many OTP attempts. Please request a new OTP.'
            });
        }

        // Verify OTP
        if (user.otpVerification.otp !== otp || new Date() > user.otpVerification.otpExpires) {
            user.otpVerification.attempts += 1;
            await user.save();
            
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired OTP',
                attemptsLeft: 3 - user.otpVerification.attempts
            });
        }

        // OTP verified, create payment order
        const amount = (process.env.RESUME_PRICE || 50) * 100; // Convert to paise

        const razorpayOrder = await razorpay.orders.create({
            amount,
            currency: 'INR',
            receipt: `resume_${Date.now()}`,
            notes: {
                userId: user._id.toString(),
                type: 'resume'
            }
        });

        // Create payment record
        const payment = new Payment({
            user: user._id,
            type: 'resume',
            amount: amount / 100,
            paymentMethod: 'razorpay',
            paymentGatewayData: {
                razorpay_order_id: razorpayOrder.id,
                gateway_order_id: razorpayOrder.id
            }
        });

        await payment.save();

        // Clear OTP verification
        user.otpVerification = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'OTP verified successfully. Proceed with payment.',
            order: {
                id: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                key: process.env.RAZORPAY_KEY_ID
            },
            paymentId: payment._id
        });

    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while verifying OTP'
        });
    }
});

// @desc    Generate resume after payment verification
// @route   POST /api/resume/generate
// @access  Private
router.post('/generate', protect, upload.single('photo'), async (req, res) => {
    try {
        const {
            name,
            qualification,
            experience,
            bio,
            dateOfBirth,
            address,
            university,
            course,
            yearOfStudy,
            skills,
            paymentId,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        // Verify payment
        const payment = await Payment.findById(paymentId);
        if (!payment || payment.status !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Payment verification required'
            });
        }

        // Check if resume already generated for this payment
        if (payment.resume.resumeGenerated) {
            return res.status(400).json({
                success: false,
                message: 'Resume already generated for this payment'
            });
        }

        const user = req.user;

        // Upload profile photo if provided
        let photoData = null;
        if (req.file) {
            try {
                photoData = await uploadToCloudinary(req.file.buffer, `${user._id}_${Date.now()}`);
            } catch (uploadError) {
                console.error('Photo upload error:', uploadError);
                return res.status(500).json({
                    success: false,
                    message: 'Error uploading profile photo'
                });
            }
        }

        // Prepare resume data
        const resumeData = {
            name: name || user.name,
            email: user.email,
            phone: user.phone,
            qualification,
            experience,
            bio,
            dateOfBirth,
            address,
            university,
            course,
            yearOfStudy: parseInt(yearOfStudy),
            skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()) : []),
            photo: photoData
        };

        // Generate PDF
        const pdfBuffer = await generateResumePDF(resumeData);

        // Upload PDF to Cloudinary
        const pdfUpload = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream({
                resource_type: 'raw',
                public_id: `campusconnect/resumes/resume_${user._id}_${Date.now()}`,
                format: 'pdf'
            }, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }).end(pdfBuffer);
        });

        // Update user profile
        user.profile = {
            ...user.profile,
            qualification,
            experience,
            bio,
            dateOfBirth,
            address,
            university,
            course,
            yearOfStudy: parseInt(yearOfStudy),
            skills: resumeData.skills,
            resume: {
                url: pdfUpload.secure_url,
                public_id: pdfUpload.public_id,
                createdAt: new Date()
            }
        };

        if (photoData) {
            user.avatar = photoData;
        }

        await user.save();

        // Update payment record
        payment.resume = {
            resumeGenerated: true,
            resumeUrl: pdfUpload.secure_url,
            resumePublicId: pdfUpload.public_id
        };

        await payment.save();

        // Send success email with resume
        try {
            await sendEmail({
                to: user.email,
                subject: 'Resume Generated Successfully - CampusConnect',
                template: 'resumeSuccess',
                data: {
                    name: user.name,
                    resumeUrl: pdfUpload.secure_url,
                    generationDate: new Date().toLocaleDateString('en-IN')
                }
            });
        } catch (emailError) {
            console.error('Resume success email error:', emailError);
        }

        res.status(201).json({
            success: true,
            message: 'Resume generated successfully!',
            resume: {
                url: pdfUpload.secure_url,
                generatedAt: new Date()
            },
            profile: user.profile
        });

    } catch (error) {
        console.error('Generate resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while generating resume'
        });
    }
});

// @desc    Get user's resume
// @route   GET /api/resume/my-resume
// @access  Private
router.get('/my-resume', protect, async (req, res) => {
    try {
        const user = req.user;

        if (!user.profile.resume || !user.profile.resume.url) {
            return res.status(404).json({
                success: false,
                message: 'No resume found. Please generate a resume first.'
            });
        }

        res.status(200).json({
            success: true,
            resume: {
                url: user.profile.resume.url,
                createdAt: user.profile.resume.createdAt
            },
            profile: user.profile
        });

    } catch (error) {
        console.error('Get resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching resume'
        });
    }
});

// @desc    Download resume
// @route   GET /api/resume/download
// @access  Private
router.get('/download', protect, async (req, res) => {
    try {
        const user = req.user;

        if (!user.profile.resume || !user.profile.resume.url) {
            return res.status(404).json({
                success: false,
                message: 'No resume found'
            });
        }

        // Redirect to Cloudinary URL for download
        res.redirect(user.profile.resume.url);

    } catch (error) {
        console.error('Download resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while downloading resume'
        });
    }
});

// @desc    Delete resume
// @route   DELETE /api/resume
// @access  Private
router.delete('/', protect, async (req, res) => {
    try {
        const user = req.user;

        if (!user.profile.resume || !user.profile.resume.public_id) {
            return res.status(404).json({
                success: false,
                message: 'No resume found to delete'
            });
        }

        // Delete from Cloudinary
        try {
            await cloudinary.uploader.destroy(user.profile.resume.public_id, {
                resource_type: 'raw'
            });
        } catch (cloudinaryError) {
            console.error('Cloudinary deletion error:', cloudinaryError);
        }

        // Remove from user profile
        user.profile.resume = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Resume deleted successfully'
        });

    } catch (error) {
        console.error('Delete resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting resume'
        });
    }
});

// @desc    Update profile information
// @route   PUT /api/resume/profile
// @access  Private
router.put('/profile', protect, upload.single('photo'), async (req, res) => {
    try {
        const {
            qualification,
            experience,
            bio,
            dateOfBirth,
            address,
            university,
            course,
            yearOfStudy,
            skills
        } = req.body;

        const user = req.user;

        // Upload new profile photo if provided
        if (req.file) {
            try {
                const photoData = await uploadToCloudinary(req.file.buffer, `${user._id}_${Date.now()}`);
                
                // Delete old photo if exists
                if (user.avatar && user.avatar.public_id) {
                    await cloudinary.uploader.destroy(user.avatar.public_id);
                }
                
                user.avatar = photoData;
            } catch (uploadError) {
                console.error('Photo upload error:', uploadError);
                return res.status(500).json({
                    success: false,
                    message: 'Error uploading profile photo'
                });
            }
        }

        // Update profile
        user.profile = {
            ...user.profile,
            qualification: qualification || user.profile.qualification,
            experience: experience || user.profile.experience,
            bio: bio || user.profile.bio,
            dateOfBirth: dateOfBirth || user.profile.dateOfBirth,
            address: address || user.profile.address,
            university: university || user.profile.university,
            course: course || user.profile.course,
            yearOfStudy: yearOfStudy ? parseInt(yearOfStudy) : user.profile.yearOfStudy,
            skills: skills ? (Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())) : user.profile.skills
        };

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            profile: user.profile,
            avatar: user.avatar
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating profile'
        });
    }
});

module.exports = router;