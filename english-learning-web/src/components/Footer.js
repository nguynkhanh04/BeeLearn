import React from 'react';

const Footer = () => {
  return (
    <footer style={footerStyles.footer}>
      <div style={footerStyles.footerContent}>
        <div style={footerStyles.footerLeftGroup}>
          <span style={footerStyles.footerBrand}>🐝 BEE LEARN</span>
          <span style={footerStyles.footerDivider}>|</span>
          <span style={footerStyles.footerCopyright}>© 2026 Bee Learn English</span>
        </div>
        <div style={footerStyles.footerRight}>
          <span style={footerStyles.footerLink}>Hướng dẫn</span>
          <span style={footerStyles.footerLink}>Hỗ trợ</span>
          <span style={footerStyles.footerLink}>Hồ sơ</span>
        </div>
      </div>
    </footer>
  );
};

const footerStyles = {
  footer: { 
    height: '60px', 
    backgroundColor: 'white', 
    borderTop: '1px solid #ECEFF1', 
    display: 'flex', 
    alignItems: 'center', 
    padding: '0 60px',
    flexShrink: 0, 
  },
  footerContent: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    width: '100%', 
    alignItems: 'center' 
  },
  footerLeftGroup: { 
    display: 'flex', 
    gap: '15px', 
    alignItems: 'center' 
  },
  footerBrand: { 
    color: '#1976D2', 
    fontWeight: 'bold',
    fontSize: '14px'
  },
  footerDivider: { color: '#ECEFF1' },
  footerCopyright: { 
    fontSize: '12px', 
    color: '#999' 
  },
  footerRight: { 
    display: 'flex', 
    gap: '25px', 
    fontSize: '12px', 
    color: '#546E7A' 
  },
  footerLink: {
    cursor: 'pointer'
  }
};

export default Footer;