import React from 'react';

const NavItem = ({ icon, label, active, isExpanded, onClick }) => {
  return (
    <div onClick={onClick} style={{ 
      ...navItemStyles.navItemContainer, 
      backgroundColor: active ? 'rgba(255, 255, 255, 0.2)' : 'transparent', 
      padding: isExpanded ? '12px 20px' : '12px 0',
      justifyContent: isExpanded ? 'flex-start' : 'center'
    }}>
      <span style={{ color: '#FFFFFF', display: 'flex' }}>{icon}</span>
      {isExpanded && <span style={navItemStyles.navLabel}>{label}</span>}
    </div>
  );
};

const navItemStyles = {
  navItemContainer: { 
    display: 'flex', 
    alignItems: 'center', 
    cursor: 'pointer', 
    margin: '0 12px', 
    borderRadius: '12px',
    transition: '0.2s'
  },
  navLabel: { 
    marginLeft: '12px', 
    fontSize: '14px', 
    color: '#FFFFFF', 
    fontWeight: '500' 
  }
};

export default NavItem;