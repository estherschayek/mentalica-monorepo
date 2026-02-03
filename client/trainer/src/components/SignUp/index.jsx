import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import DropDown from '@commonClient/components/DropDown';
import Input from '@commonClient/components/Input';
import styles from './style.module.scss';
import circleIcon from '@commonClient/assets/circle.svg';
import uploadIcon from '@commonClient/assets/uploadIcon.svg';
import TextWithLink from '@commonClient/components/TextWithLink';
import { authService } from '@commonClient/api/authApi';
import Button from '@commonClient/components/Button/Button';
import eyeOpen from '@commonClient/assets/eyeOpen.svg';
import eyeClosed from '@commonClient/assets/eyeClosed.svg';
import FileUpload from '@commonClient/components/FileUpload';

const SignUp = ({ onToggleForm }) => {
    const { t } = useTranslation();
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        // Personal Details
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        password: '',
        // Professional Details - aligned with server model
        organisation: '',
        education: '',
        yearsOfExperience: '',
        licenseNumber: '',
        majorSpecialization: '',
        secondSpecialization: [], // This will be an array for multi-select UI
        consultingMethod: '',
        languages: [], // This will be an array for multi-select UI
        fullSessionPrice: '',
        shortSessionPrice: '',
        videoConsulting: false,
        profileImage: null
    });
    const [isTouched, setIsTouched] = useState({
        // email: false,
        // password: false,
        // firstName: false,
        // lastName: false,
    });

    const consultingMethods = [
        t('consultingMethods.method1'),
        t('consultingMethods.method2'),
        t('consultingMethods.method3'),
        t('consultingMethods.method4'),
        t('consultingMethods.method5'),
        t('consultingMethods.method6')
    ];

    const expertiseOptions = [
        t('expertiseOptions.expertise1'),
        t('expertiseOptions.expertise2'),
        t('expertiseOptions.expertise3'),
        t('expertiseOptions.expertise4'),
        t('expertiseOptions.expertise5')
    ];

    const languageOptions = [
        t('languageOptions.hebrew'),
        t('languageOptions.english'),
        t('languageOptions.arabic'),
        t('languageOptions.russian'),
        t('languageOptions.french'),
        t('languageOptions.spanish')
    ];

    const [showPersonalDetails, setShowPersonalDetails] = useState(true);
    const [showProfessionalDetails, setShowProfessionalDetails] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imageUrl, setImageUrl] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadError, setUploadError] = useState(null);
    const [passwordError, setPasswordError] = useState('');
    const [errors, setErrors] = useState({});

    // Validation for personal details
    const isPersonalDetailsValid =
        formData.firstName.trim() &&
        formData.lastName.trim() &&
        formData.phone.trim() &&
        formData.email.trim() &&
        formData.password && // Added password validation
        !passwordError;

    const handleInputChange = (field, value) => {
        let newValue = value;

        // המרה למספר בשדות מחירים
        if (["fullSessionPrice", "shortSessionPrice", "yearsOfExperience"].includes(field)) {
            newValue = Number(value);
        }

        setFormData(prev => ({ ...prev, [field]: newValue }));

        let errorMsg = "";
        if (!newValue && ["firstName", "lastName", "phone", "email", "password"].includes(field)) {
            errorMsg = t('requiredField');
        }
        else if (field === "password") {
            const hasUpperCase = /[A-Z]/.test(value);
            const numberCount = (value.match(/\d/g) || []).length;
            if (value.length < 8 || !hasUpperCase || numberCount < 2) {
                errorMsg = t('passwordRequirements');
            }
        }
        else if (field === "email") {
            const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            if (!emailValid) errorMsg = t('invalidEmail');
        }
        else if (field === "phone") {
            const phoneValid = /^\+?[0-9]{7,15}$/.test(value);
            if (!phoneValid) errorMsg = t('invalidPhoneNumber');
        }

        // עדכון השגיאות
        setErrors(prev => ({ ...prev, [field]: errorMsg }));

        // אם מדובר בסיסמה, נעדכן גם את passwordError (לטול־טיפ)
        if (field === 'password') {
            setPasswordError(errorMsg);
        }
    };



    const handleSecondSpecialization = (specialization) => {
        if (!formData.secondSpecialization.includes(specialization) && formData.secondSpecialization.length < 3) {
            setFormData(prev => ({
                ...prev,
                secondSpecialization: [...prev.secondSpecialization, specialization]
            }));
        }
    };

    const removeSecondSpecialization = (specializationToRemove) => {
        setFormData(prev => ({
            ...prev,
            secondSpecialization: prev.secondSpecialization.filter(spec => spec !== specializationToRemove)
        }));
    };

    const handleLanguages = (language) => {
        if (!formData.languages.includes(language) && formData.languages.length < 3) {
            setFormData(prev => ({
                ...prev,
                languages: [...prev.languages, language]
            }));
        }
    };

    const removeLanguage = (languageToRemove) => {
        setFormData(prev => ({
            ...prev,
            languages: prev.languages.filter(lang => lang !== languageToRemove)
        }));
    };

    // Convert file to BASE64
    const fileToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    // Image upload - convert to BASE64
    const handleImageSelect = async (file) => {
        setUploadingImage(true);
        setUploadError(null);
        try {
            const base64String = await fileToBase64(file);
            setSelectedImage(file);
            setImageUrl(base64String);
        } catch (error) {
            setUploadError(error.message || 'Failed to process image');
            setSelectedImage(null);
            setImageUrl(null);
        } finally {
            setUploadingImage(false);
        }
    };
    const handleRemoveImage = () => {
        setSelectedImage(null);
        setImageUrl(null);
        setUploadError(null);
    };


    useEffect(() => {
        console.log('UPDATED FORM DATA', formData);
    }, [formData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {

            // Build data object for server, ensuring field names match the server model
            const data = {
                email: formData.email,
                password: formData.password,
                role: 'therapist',
                fullName: `${formData.firstName} ${formData.lastName}`,
                phone: formData.phone,
                organisation: formData.organisation,
                education: formData.education,
                yearsOfExperience: formData.yearsOfExperience,
                licenseNumber: formData.licenseNumber,
                consultingMethod: formData.consultingMethod,
                languages: formData.languages, // Server expects an array of strings
                fullSessionPrice: formData.fullSessionPrice,
                shortSessionPrice: formData.shortSessionPrice,
                videoConsulting: formData.videoConsulting,
                majorSpecialization: formData.majorSpecialization,
                secondSpecialization: formData.secondSpecialization.join(', '), // Server expects a string
            };

            if (imageUrl) {
                data.profileImage = imageUrl;
            }

            console.log('REGISTER DATA', data);
            // Send registration request
            const response = await authService.register(data);
            if (response.success) {
                setIsSubmitted(true);
                console.log('Registration successful');
            } else {
                alert(response.message || 'Registration failed');
            }
        } catch (err) {
            alert(err.message || 'Registration failed');
        }
    };

    if (isSubmitted) {
        return (
            <div className={styles.container}>
                <div className={styles.successMessage}>
                    <h2 className={styles.successTitle}>{t('thankYouForRegistration')}</h2>
                    <p className={styles.successText}>
                        {t('profileVerification')}
                        <br />
                        {t('emailUpdate')}
                    </p>
                    <Button onClick={onToggleForm} style={{ marginTop: 24 }}>
                        {t('goToSignIn')}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <>
            <h1 className={styles.headerTitle}>{t('expertRegistration')}</h1>
            <form className={styles.signupForm} onSubmit={handleSubmit}>
                <DropDown
                    title={t('personalDetails')}
                    open={showPersonalDetails}
                    onToggle={() => setShowPersonalDetails(!showPersonalDetails)}
                >
                    <div className={styles.inputGroup}>
                        <Input
                            type="text"
                            label={t('firstName')}
                            value={formData.firstName}
                            onChange={handleInputChange}
                            onBlur={() => setIsTouched(prev => ({ ...prev, firstName: true }))}
                            name="firstName"
                            required
                        />
                        {errors.firstName && isTouched.firstName && (
                            <div className={styles.error} style={{ color: 'red', fontSize: 13 }}>{errors.firstName}</div>
                        )}
                        <Input
                            type="text"
                            label={t('lastName')}
                            value={formData.lastName}
                            onChange={handleInputChange}
                            onBlur={() => setIsTouched(prev => ({ ...prev, firstName: true }))}
                            name="lastName"
                            required
                        />
                        {errors.lastName && isTouched.lastName && (
                            <div className={styles.error} style={{ color: 'red', fontSize: 13 }}>{errors.lastName}</div>
                        )}
                        <Input
                            type="tel"
                            label={t('phoneNumber')}
                            value={formData.phone}
                            onChange={handleInputChange}
                            onBlur={() => setIsTouched(prev => ({ ...prev, phone: true }))}
                            name="phone"
                            required
                        />
                         {errors.phone && isTouched.phone && (
                            <div style={{ color: 'red', fontSize: 13 }}>{errors.phone}</div>
                        )}
                    
                        <Input
                            type="email"
                            label={t('email')}
                            value={formData.email}
                            onChange={handleInputChange}
                            onBlur={() => setIsTouched(prev => ({ ...prev, email: true }))}
                            name="email"
                            autoComplete="email"
                            required
                        />
                        {errors.email && isTouched.email && (
                            <div style={{ color: 'red', fontSize: 13 }}>{errors.email}</div>
                        )}
                        <Input
                            type={showPassword ? "text" : "password"}
                            label={t('password')}
                            value={formData.password || ''}
                            onChange={(name, value) => handleInputChange("password", value)} // חשוב להעביר את השם
                            onBlur={() => setIsTouched(prev => ({ ...prev, password: true }))} // נוסיף גם touched
                            name="password"
                            required
                            rightElement={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                    tabIndex={-1}
                                >
                                    <img
                                        src={showPassword ? eyeOpen : eyeClosed}
                                        alt={showPassword ? t('hide') : t('show')}
                                        style={{ width: 22, height: 22 }}
                                    />
                                </button>
                            }
                        />

                        {errors.password && isTouched.password && (
                            <div className={styles.error} style={{ color: 'red', fontSize: 13 }}>
                                {errors.password}
                            </div>
                        )}

                        <Input
                            isDropdown
                            label={t('organization')}
                            value={formData.organisation} // TODO: Server has typo 'organisation' instead of 'organization' - fix in server
                            onChange={handleInputChange}
                            name="organisation" // TODO: Server has typo 'organisation' instead of 'organization' - fix in server
                            options={[
                                t('organizations.israeliConsultants'),
                                t('organizations.israeliCoaches'),
                                t('organizations.psychologists'),
                                t('organizations.socialWorkers'),
                                t('organizations.other')
                            ]}
                            placeholder={t('selectOrganization')}
                            required
                            icon={circleIcon}
                        />
                        <Button type="button" onClick={() => { setShowPersonalDetails(false); setShowProfessionalDetails(true); }} disabled={!isPersonalDetailsValid}>
                            {t('confirm')}
                        </Button>
                    </div>
                </DropDown>

                <DropDown
                    title={t('professionalDetails')}
                    open={showProfessionalDetails}
                    onToggle={() => setShowProfessionalDetails(!showProfessionalDetails)}
                >
                    <div className={styles.inputGroup}>
                        <Input
                            type="text"
                            label={t('education')}
                            value={formData.education}
                            onChange={handleInputChange}
                            name="education"
                            required
                        />

                        <Input
                            type="number"
                            label={t('yearsOfExperience')}
                            value={formData.yearsOfExperience}
                            onChange={handleInputChange}
                            name="yearsOfExperience"
                            required
                        />

                        <Input
                            type="text"
                            label={t('licenseNumber')}
                            value={formData.licenseNumber}
                            onChange={handleInputChange}
                            name="licenseNumber"
                            placeholder="מספר רישיון מקצועי"
                            required
                        />

                        <Input
                            isDropdown
                            label={t('majorSpecialization')}
                            value={formData.majorSpecialization}
                            onChange={handleInputChange}
                            name="majorSpecialization"
                            options={expertiseOptions}
                            placeholder={t('selectMajorSpecialization')}
                            icon={circleIcon}
                            required
                        />

                        <Input
                            isDropdown
                            label={t('secondaryExpertise')}
                            value=""
                            onChange={(name, value) => handleSecondSpecialization(value)}
                            name="secondSpecialization"
                            options={expertiseOptions}
                            placeholder={t('selectSecondarySpecialization')}
                            icon={circleIcon}
                        />
                        <div className={styles.tags}>
                            {formData.secondSpecialization.map((expertise, index) => (
                                <span key={index} className={styles.tag} onClick={() => removeSecondSpecialization(expertise)}>
                                    {expertise}
                                </span>
                            ))}
                        </div>

                        <Input
                            isDropdown
                            label={t('consultingMethod')}
                            value={formData.consultingMethod}
                            onChange={handleInputChange}
                            name="consultingMethod"
                            options={consultingMethods}
                            placeholder={t('selectConsultingMethod')}
                            icon={circleIcon}
                            required
                        />

                        <Input
                            isDropdown
                            label={t('languages')}
                            value=""
                            onChange={(name, value) => handleLanguages(value)}
                            name="languages"
                            options={languageOptions}
                            placeholder={t('selectLanguages')}
                            icon={circleIcon}
                        />
                        <div className={styles.tags}>
                            {formData.languages.map((language, index) => (
                                <span key={index} className={styles.tag} onClick={() => removeLanguage(language)}>
                                    {language}
                                </span>
                            ))}
                        </div>

                        <label>{t('videoConsultingPrices')}</label>
                        <Input
                            type="number"
                            value={formData.fullSessionPrice}
                            onChange={handleInputChange}
                            name="fullSessionPrice"
                            placeholder={t('fullSession')}
                            required
                        />
                        <Input
                            type="number"
                            value={formData.shortSessionPrice}
                            onChange={handleInputChange}
                            name="shortSessionPrice"
                            placeholder={t('shortSession')}
                            required
                        />

                        <Input
                            type="checkbox"
                            label={t('videoConsulting')}
                            checked={formData.videoConsulting}
                            onChange={handleInputChange}
                            name="videoConsulting"
                        />

                        <FileUpload
                            onFileSelect={handleImageSelect}
                            type="image"
                            accept="image/*"
                            label={uploadingImage ? t('loading') : t('profileImage')}
                            disabled={uploadingImage}
                            showPreview={true}
                            selectedFile={selectedImage}
                            onRemove={handleRemoveImage}
                        />
                        {uploadError && <div style={{ color: 'red', fontSize: 14 }}>{uploadError}</div>}
                        <Button type="submit">
                            {t('registerHere')}
                        </Button>
                    </div>
                </DropDown>
                <TextWithLink
                    text={t('alreadyRegistered')}
                    linkText={t('alreadyRegisteredDescription')}
                    onClick={onToggleForm}
                />
            </form>
        </>
    );
}

export default SignUp;