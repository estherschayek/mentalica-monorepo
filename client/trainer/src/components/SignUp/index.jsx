import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import DropDown from '../DropDown';
import Input from '../Input';
import styles from './style.module.scss';
import circleIcon from '../../assets/circle.svg';
import uploadIcon from '../../assets/uploadIcon.svg';
import TextWithLink from '../TextWithLink';
import { authService } from '../../api/authApi';
import Button from '../Button/Button';
import eyeOpen from '../../assets/eyeOpen.svg';
import eyeClosed from '../../assets/eyeClosed.svg';
import FileUpload from '../FileUpload';
import { uploadService } from '../../api/uploadApi';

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

    // Validation for personal details
    const isPersonalDetailsValid =
        formData.firstName.trim() &&
        formData.lastName.trim() &&
        formData.phone.trim() &&
        formData.email.trim() &&
        formData.password && // Added password validation
        !passwordError;

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
        if (field === 'password') {
            // Simple client-side validation for tooltip
            const hasUpperCase = /[A-Z]/.test(value);
            const numberCount = (value.match(/\d/g) || []).length;
            if (!hasUpperCase || numberCount < 2) {
                setPasswordError(t('passwordRequirements'));
            } else {
                setPasswordError('');
            }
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

    // Image upload
    const handleImageSelect = async (file) => {
        setUploadingImage(true);
        setUploadError(null);
        try {
            const result = await uploadService.uploadImage(file);
            setSelectedImage(file);
            setImageUrl(result.fileUrl);
        } catch (error) {
            setUploadError(error.message);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            console.log('FORM DATA', formData);
            // Build data object for server, ensuring field names match the server model
            const data = {
                email: formData.email,
                password: formData.password,
                role: 'therapist',
                fullName: `${formData.firstName} ${formData.lastName}`,
                phone: formData.phone,
                organisation: formData.organisation,
                education: formData.education,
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
                            onChange={(e) => handleInputChange('firstName', e.target.value)}
                            name="firstName"
                            required
                        />
                        <Input
                            type="text"
                            label={t('lastName')}
                            value={formData.lastName}
                            onChange={(e) => handleInputChange('lastName', e.target.value)}
                            name="lastName"
                            required
                        />
                        <Input
                            type="tel"
                            label={t('phoneNumber')}
                            value={formData.phone}
                            onChange={(e) => handleInputChange('phone', e.target.value)}
                            name="phone"
                            required
                        />
                        <Input
                            type="email"
                            label={t('email')}
                            value={formData.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            name="email"
                            required
                        />
                        <Input
                            type={showPassword ? "text" : "password"}
                            label={t('password')}
                            value={formData.password || ''}
                            onChange={(e) => handleInputChange('password', e.target.value)}
                            name="password"
                            placeholder="לפחות אות גדולה אחת ו-2 מספרים" // Added password requirements in placeholder
                            required
                            rightElement={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                    tabIndex={-1}
                                >
                                    <img src={showPassword ? eyeOpen : eyeClosed} alt={showPassword ? t('hide') : t('show')} style={{ width: 22, height: 22 }} />
                                </button>
                            }
                            tooltip={passwordError || undefined}
                        />

                        <Input
                            isDropdown
                            label={t('organization')}
                            value={formData.organisation} // TODO: Server has typo 'organisation' instead of 'organization' - fix in server
                            onChange={(e) => handleInputChange('organisation', e.target.value)}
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
                            onChange={(e) => handleInputChange('education', e.target.value)}
                            name="education"
                            required
                        />

                        <Input
                            type="text"
                            label={t('licenseNumber')}
                            value={formData.licenseNumber}
                            onChange={(e) => handleInputChange('licenseNumber', e.target.value)}
                            name="licenseNumber"
                            placeholder="מספר רישיון מקצועי"
                            required
                        />

                        <Input
                            isDropdown
                            label={t('majorSpecialization')}
                            value={formData.majorSpecialization}
                            onChange={(e) => handleInputChange('majorSpecialization', e.target.value)}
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
                            onChange={(e) => handleInputChange('consultingMethod', e.target.value)}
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
                            onChange={(e) => handleInputChange('fullSessionPrice', e.target.value)}
                            name="fullSessionPrice"
                            placeholder={t('fullSession')}
                            required
                        />
                        <Input
                            type="number"
                            value={formData.shortSessionPrice}
                            onChange={(e) => handleInputChange('shortSessionPrice', e.target.value)}
                            name="shortSessionPrice"
                            placeholder={t('shortSession')}
                            required
                        />

                        <Input
                            type="checkbox"
                            label={t('videoConsulting')}
                            checked={formData.videoConsulting}
                            onChange={(e) => handleInputChange('videoConsulting', e.target.value)}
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