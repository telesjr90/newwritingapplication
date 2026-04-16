import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import {
  alpha,
  ListItemIcon,
  ListItemText,
  Menu as MuiMenu,
  MenuItem as MuiMenuItem,
  MenuProps as MuiMenuProps,
  styled,
  Typography
} from '@mui/material';
import React from 'react';
import { useMonitoring } from '@/components/design-system/molecules/TextField/useMonitoring';

export interface MenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  divider?: boolean;
  items?: MenuItem[];
  shortcut?: string;
}

export interface MenuProps extends Omit<MuiMenuProps, 'children'> {
  items: MenuItem[];
  trackingId?: string;
}

interface NestedMenuProps extends MenuProps {
  parentId: string;
  parentElement: HTMLElement;
}

const StyledMenu = styled(MuiMenu)(({ theme }) => ({
  '& .MuiPaper-root': {
    borderRadius: theme.shape.borderRadius,
    minWidth: 180,
    boxShadow: theme.shadows[3],
    '& .MuiMenuItem-root': {
      padding: theme.spacing(1, 2),
      '& .MuiListItemIcon-root': {
        minWidth: 36,
      },
      '& .MuiSvgIcon-root': {
        fontSize: 18,
      },
      '&:active': {
        backgroundColor: alpha(
          theme.palette.primary.main,
          theme.palette.action.selectedOpacity
        ),
      },
    },
  },
}));

const StyledMenuItem = styled(MuiMenuItem)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  '& .menu-item-content': {
    display: 'flex',
    alignItems: 'center',
    flex: 1,
  },
  '& .menu-item-shortcut': {
    marginLeft: theme.spacing(2),
    color: theme.palette.text.secondary,
  },
  '& .menu-item-arrow': {
    marginLeft: theme.spacing(1),
  },
}));

const NestedMenu: React.FC<NestedMenuProps> = ({
  items,
  parentId,
  parentElement,
  trackingId,
  ...props
}) => {
  const { trackEvent } = useMonitoring();
  const [activeItem, setActiveItem] = React.useState<MenuItem | null>(null);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMouseEnter = (event: React.MouseEvent<HTMLElement>, item: MenuItem) => {
    if (item.items) {
      setActiveItem(item);
      setAnchorEl(event.currentTarget);
    }
  };

  const handleMouseLeave = () => {
    setActiveItem(null);
    setAnchorEl(null);
  };

  const handleClick = (item: MenuItem) => {
    if (!item.items && item.onClick) {
      item.onClick();
      if (trackingId) {
        trackEvent('menu_item_click', {
          menuId: trackingId,
          itemId: item.id,
          parentId,
        });
      }
    }
  };

  return (
    <StyledMenu
      {...props}
      anchorEl={parentElement}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      onClose={() => {
        props.onClose?.({}, 'backdropClick');
        setActiveItem(null);
        setAnchorEl(null);
      }}
    >
      {items.map((item) => (
        <React.Fragment key={item.id}>
          <StyledMenuItem
            onClick={() => handleClick(item)}
            disabled={item.disabled}
            divider={item.divider}
            onMouseEnter={(e) => handleMouseEnter(e, item)}
            onMouseLeave={handleMouseLeave}
          >
            <div className="menu-item-content">
              {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
              <ListItemText primary={item.label} />
            </div>
            {item.shortcut && (
              <Typography variant="body2" className="menu-item-shortcut">
                {item.shortcut}
              </Typography>
            )}
            {item.items && (
              <KeyboardArrowRightIcon
                fontSize="small"
                className="menu-item-arrow"
              />
            )}
          </StyledMenuItem>
          {item.items && activeItem?.id === item.id && (
            <NestedMenu
              items={item.items}
              parentId={item.id}
              parentElement={anchorEl!}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              trackingId={trackingId}
            />
          )}
        </React.Fragment>
      ))}
    </StyledMenu>
  );
};

export const Menu: React.FC<MenuProps> = ({
  items,
  trackingId,
  ...props
}) => {
  const { trackEvent } = useMonitoring();
  const [activeItem, setActiveItem] = React.useState<MenuItem | null>(null);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMouseEnter = (event: React.MouseEvent<HTMLElement>, item: MenuItem) => {
    if (item.items) {
      setActiveItem(item);
      setAnchorEl(event.currentTarget);
    }
  };

  const handleMouseLeave = () => {
    setActiveItem(null);
    setAnchorEl(null);
  };

  const handleClick = (item: MenuItem) => {
    if (!item.items && item.onClick) {
      item.onClick();
      if (trackingId) {
        trackEvent('menu_item_click', {
          menuId: trackingId,
          itemId: item.id,
        });
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent, item: MenuItem) => {
    switch (event.key) {
      case 'ArrowRight':
        if (item.items) {
          setActiveItem(item);
          setAnchorEl(event.currentTarget as HTMLElement);
        }
        break;
      case 'ArrowLeft':
        setActiveItem(null);
        setAnchorEl(null);
        break;
      case 'Enter':
      case ' ':
        handleClick(item);
        break;
      default:
        break;
    }
  };

  return (
    <StyledMenu {...props}>
      {items.map((item) => (
        <React.Fragment key={item.id}>
          <StyledMenuItem
            onClick={() => handleClick(item)}
            disabled={item.disabled}
            divider={item.divider}
            onMouseEnter={(e) => handleMouseEnter(e, item)}
            onMouseLeave={handleMouseLeave}
            onKeyDown={(e) => handleKeyDown(e, item)}
          >
            <div className="menu-item-content">
              {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
              <ListItemText primary={item.label} />
            </div>
            {item.shortcut && (
              <Typography variant="body2" className="menu-item-shortcut">
                {item.shortcut}
              </Typography>
            )}
            {item.items && (
              <KeyboardArrowRightIcon
                fontSize="small"
                className="menu-item-arrow"
              />
            )}
          </StyledMenuItem>
          {item.items && activeItem?.id === item.id && (
            <NestedMenu
              items={item.items}
              parentId={item.id}
              parentElement={anchorEl!}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              trackingId={trackingId}
            />
          )}
        </React.Fragment>
      ))}
    </StyledMenu>
  );
};
