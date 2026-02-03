import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import DropDown from '@commonClient/components/DropDown';
import Input from '@commonClient/components/Input';
import FileUpload from '@commonClient/components/FileUpload';
import Button from '@commonClient/components/Button/Button';
import styles from './style.module.scss';
import { authService } from '@commonClient/api/authApi';
import useAuthStore from '../../stores/authStore';

const UpdateProfile = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, updateProfile } = useAuthStore();

  const [formData, setFormData] = useState({
    firstName: user?.fullName?.split(' ')[0] || '',
    lastName: user?.fullName?.split(' ')[1] || '',
    phone: user?.phone || '',
    email: user?.email || '',
    organisation: user?.organisation || '',
    education: user?.education || '',
    yearsOfExperience: user?.yearsOfExperience || '',
    licenseNumber: user?.licenseNumber || '',
    majorSpecialization: user?.majorSpecialization || '',
    secondSpecialization: Array.isArray(user?.secondSpecialization) ? user.secondSpecialization : [],
    consultingMethod: user?.consultingMethod || '',
    languages: Array.isArray(user?.languages) ? user.languages : [],
    fullSessionPrice: user?.fullSessionPrice || '',
    shortSessionPrice: user?.shortSessionPrice || '',
    videoConsulting: user?.videoConsulting || false,
    profileImage: user?.profileImage || null
  });

  // Initialize with existing BASE64 image if available
  const existingImageIsBase64 = user?.profileImage && typeof user.profileImage === 'string' && user.profileImage.startsWith('data:image/');
  const [selectedImage, setSelectedImage] = useState(null); // File object for new uploads
  const [imageUrl, setImageUrl] = useState(user?.profileImage || null); // BASE64 string for display and saving
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showPersonalDetails, setShowPersonalDetails] = useState(true);
  const [showProfessionalDetails, setShowProfessionalDetails] = useState(false);

  const [formOptions, setFormOptions] = useState({
    consultingMethods: [],
    languageOptions: [],
    organizations: []
  });
  const [loadingFormData, setLoadingFormData] = useState(true);
  const [formDataError, setFormDataError] = useState(null);
  const [formDataWarnings, setFormDataWarnings] = useState(null);

  useEffect(() => {
    const loadFormData = async () => {
      try {
        setLoadingFormData(true);
        setFormDataError(null);
        setFormDataWarnings(null);
        const response = await authService.getProfileFormData();
        const data = response.data;

        setFormOptions({
          consultingMethods: data.consultingMethods.map(method => method.nameHeb),
          languageOptions: data.languages.map(language => language.nameHeb),
          organizations: data.organizations.map(org => org.nameHeb)
        });

        if (response.warnings) setFormDataWarnings(response.warnings);
      } catch (error) {
        console.error('Error loading form data:', error);
        setFormDataError('לא ניתן לטעון נתונים מהשרת. אנא נסה שוב מאוחר יותר.');
      } finally {
        setLoadingFormData(false);
      }
    };

    loadFormData();
  }, [t]);

  const retryLoadFormData = async () => {
    setLoadingFormData(true);
    setFormDataError(null);
    try {
      const response = await authService.getProfileFormData();
      const data = response.data;
      setFormOptions({
        consultingMethods: data.consultingMethods.map(method => method.nameHeb),
        languageOptions: data.languages.map(language => language.nameHeb),
        organizations: data.organizations.map(org => org.nameHeb)
      });
    } catch (error) {
      setFormDataError('לא ניתן לטעון נתונים מהשרת. אנא נסה שוב מאוחר יותר.');
    } finally {
      setLoadingFormData(false);
    }
  };

  const handleInputChange = (field, value) => {
    let newValue = value;
    if (['fullSessionPrice', 'shortSessionPrice', 'yearsOfExperience'].includes(field)) {
      newValue = Number(value);
    }
    setFormData(prev => ({ ...prev, [field]: newValue }));
  };

  const handleSecondSpecialization = specialization => {
    if (!formData.secondSpecialization.includes(specialization) && formData.secondSpecialization.length < 3) {
      setFormData(prev => ({
        ...prev,
        secondSpecialization: [...prev.secondSpecialization, specialization]
      }));
    }
  };

  const removeSecondSpecialization = specializationToRemove => {
    setFormData(prev => ({
      ...prev,
      secondSpecialization: prev.secondSpecialization.filter(spec => spec !== specializationToRemove)
    }));
  };

  const handleLanguages = language => {
    if (!formData.languages.includes(language) && formData.languages.length < 3) {
      setFormData(prev => ({
        ...prev,
        languages: [...prev.languages, language]
      }));
    }
  };

  const removeLanguage = languageToRemove => {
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

  const handleImageSelect = async file => {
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
    setFormData(prev => ({ ...prev, profileImage: null }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const data = {
        fullName: `${formData.firstName} ${formData.lastName}`,
        phone: formData.phone,
        email: formData.email,
        organisation: formData.organisation,
        education: formData.education,
        yearsOfExperience: formData.yearsOfExperience,
        licenseNumber: formData.licenseNumber,
        majorSpecialization: formData.majorSpecialization,
        secondSpecialization: formData.secondSpecialization.join(', '),
        consultingMethod: formData.consultingMethod,
        languages: formData.languages,
        fullSessionPrice: formData.fullSessionPrice,
        shortSessionPrice: formData.shortSessionPrice,
        videoConsulting: formData.videoConsulting,
        profileImage: imageUrl || null // Send null if no image
      };
      await updateProfile(data);
      navigate('/profile');
    } catch (err) {
      alert(err.message || t('updateFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.headerTitle}>{t('updateProfile')}</h1>

      {formDataWarnings && (
        <div className={styles.warningBox}>
          <strong>⚠️ {t('warning')}:</strong> {formDataWarnings}
        </div>
      )}

      {loadingFormData ? (
        <div className={styles.loadingBox}>{t('loading')}...</div>
      ) : formDataError ? (
        <div className={styles.errorBox}>
          <div className={styles.icon}>❌</div>
          <h3>שגיאה בטעינת נתוני הטופס</h3>
          <p>{formDataError}</p>
          <Button type="button" onClick={retryLoadFormData} className={styles.retryButton}>
            נסה שוב
          </Button>
        </div>
      ) : (
        <form className={styles.updateForm} onSubmit={handleSubmit}>
          <DropDown
            title={t('personalDetails')}
            open={showPersonalDetails}
            onToggle={() => setShowPersonalDetails(prev => !prev)}
          >
            <div className={styles.inputGroup}>
              <Input type="text" label={t('firstName')} value={formData.firstName} onChange={handleInputChange} name="firstName" placeholder={user?.fullName?.split(' ')[0] || ''} required />
              <Input type="text" label={t('lastName')} value={formData.lastName} onChange={handleInputChange} name="lastName" placeholder={user?.fullName?.split(' ')[1] || ''} required />
              <Input type="tel" label={t('phoneNumber')} value={formData.phone} onChange={handleInputChange} name="phone" placeholder={user?.phone || ''} required />
              <Input type="email" label={t('email')} value={formData.email} onChange={handleInputChange} name="email" placeholder={user?.email || ''} required />
              <Input isDropdown label={t('organization')} value={formData.organisation} onChange={handleInputChange} name="organisation" options={formOptions.organizations} placeholder={t('selectOrganization')} />
              <Button type="button" onClick={() => { setShowPersonalDetails(false); setShowProfessionalDetails(true); }}>
                {t('confirm')}
              </Button>
            </div>
          </DropDown>

          <DropDown
            title={t('professionalDetails')}
            open={showProfessionalDetails}
            onToggle={() => setShowProfessionalDetails(prev => !prev)}
          >
            <div className={styles.inputGroup}>
              <Input type="text" label={t('education')} value={formData.education} onChange={handleInputChange} name="education" placeholder={user?.education || ''} required />
              <Input type="number" label={t('yearsOfExperience')} value={formData.yearsOfExperience} onChange={handleInputChange} name="yearsOfExperience" placeholder={user?.yearsOfExperience || ''} required />
              <Input type="text" label={t('licenseNumber')} value={formData.licenseNumber} onChange={handleInputChange} name="licenseNumber" placeholder={user?.licenseNumber || ''} required />
              <Input isDropdown label={t('majorSpecialization')} value={formData.majorSpecialization} onChange={handleInputChange} name="majorSpecialization" options={formOptions.expertiseOptions} placeholder={user?.majorSpecialization || ''} />
              <Input isDropdown label={t('secondaryExpertise')} value="" onChange={(name, value) => handleSecondSpecialization(value)} name="secondSpecialization" options={formOptions.expertiseOptions} placeholder={t('selectSecondarySpecialization')} />
              <div className={styles.tags}>
                {formData.secondSpecialization.map((spec, i) => (
                  <span key={i} className={styles.tag} onClick={() => removeSecondSpecialization(spec)}>
                    {spec}
                  </span>
                ))}
              </div>
              <Input isDropdown label={t('consultingMethod')} value={formData.consultingMethod} onChange={handleInputChange} name="consultingMethod" options={formOptions.consultingMethods} placeholder={user?.consultingMethod || ''} />
              <Input isDropdown label={t('languages')} value="" onChange={(name, value) => handleLanguages(value)} name="languages" options={formOptions.languageOptions} placeholder={t('selectLanguages')} />
              <div className={styles.tags}>
                {formData.languages.map((language, index) => (
                  <span key={index} className={styles.tag} onClick={() => removeLanguage(language)}>
                    {language}
                  </span>
                ))}
              </div>

              <Input type="number" label={t('fullSessionPrice')} value={formData.fullSessionPrice} onChange={handleInputChange} name="fullSessionPrice" placeholder={user?.fullSessionPrice || ''} />
              <Input type="number" label={t('shortSessionPrice')} value={formData.shortSessionPrice} onChange={handleInputChange} name="shortSessionPrice" placeholder={user?.shortSessionPrice || ''} />
              <Input type="checkbox" label={t('videoConsulting')} checked={formData.videoConsulting} onChange={handleInputChange} name="videoConsulting" />

              {/* Show existing BASE64 image if available and no new file selected */}
              {imageUrl && !selectedImage && typeof imageUrl === 'string' && imageUrl.startsWith('data:image/') && (
                <div style={{ marginBottom: '16px' }}>
                  <img 
                    src={imageUrl} 
                    alt="Profile preview" 
                    style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: '8px', border: '1px solid #ddd' }}
                  />
                  <button 
                    type="button" 
                    onClick={handleRemoveImage}
                    style={{ marginTop: '8px', padding: '4px 8px', cursor: 'pointer' }}
                  >
                    {t('removeImage') || 'הסר תמונה'}
                  </button>
                </div>
              )}
              <FileUpload 
                onFileSelect={handleImageSelect} 
                type="image" 
                accept="image/*" 
                label={uploadingImage ? t('loading') : t('profileImage')} 
                disabled={uploadingImage} 
                showPreview 
                selectedFile={selectedImage} 
                onRemove={handleRemoveImage} 
              />
              {uploadError && <div className={styles.errorText}>{uploadError}</div>}
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? t('saving') : t('saveChanges')}
              </Button>
            </div>
          </DropDown>
        </form>
      )}
    </div>
  );
};

export default UpdateProfile;