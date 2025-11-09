'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@jindc/ui/lib/utils';

interface CustomDropdownMenuProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'start' | 'end' | 'center';
  side?: 'top' | 'bottom' | 'left' | 'right';
  sideOffset?: number;
  alignOffset?: number;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CustomDropdownMenu({
  trigger,
  children,
  align = 'start',
  side = 'bottom',
  sideOffset = 4,
  alignOffset = 0,
  className,
  open: controlledOpen,
  onOpenChange,
}: CustomDropdownMenuProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [isPositionCalculated, setIsPositionCalculated] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (value: boolean) => {
      if (!isControlled) {
        setInternalOpen(value);
      }
      onOpenChange?.(value);
    },
    [isControlled, onOpenChange]
  );

  // Reset position calculated flag when dropdown closes
  useEffect(() => {
    if (!open) {
      setIsPositionCalculated(false);
      setPosition({ top: 0, left: 0 });
    }
  }, [open]);

  // Calculate position when dropdown opens
  useEffect(() => {
    if (!open || !triggerRef.current) return;

    const calculatePosition = () => {
      if (!triggerRef.current || !contentRef.current) {
        // If content not ready, try again
        requestAnimationFrame(calculatePosition);
        return;
      }

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const contentRect = contentRef.current.getBoundingClientRect();

      // Ensure content has dimensions
      if (contentRect.width === 0 || contentRect.height === 0) {
        requestAnimationFrame(calculatePosition);
        return;
      }

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const scrollX = window.scrollX || window.pageXOffset;
      const scrollY = window.scrollY || window.pageYOffset;

      let top = 0;
      let left = 0;

      // Calculate position based on side
      if (side === 'bottom') {
        top = triggerRect.bottom + sideOffset + scrollY;
      } else if (side === 'top') {
        top = triggerRect.top - contentRect.height - sideOffset + scrollY;
      } else if (side === 'right') {
        left = triggerRect.right + sideOffset + scrollX;
        top = triggerRect.top + scrollY;
      } else if (side === 'left') {
        left = triggerRect.left - contentRect.width - sideOffset + scrollX;
        top = triggerRect.top + scrollY;
      }

      // Calculate alignment
      if (side === 'bottom' || side === 'top') {
        if (align === 'start') {
          left = triggerRect.left + alignOffset + scrollX;
        } else if (align === 'end') {
          left = triggerRect.right - contentRect.width - alignOffset + scrollX;
        } else {
          // center
          left =
            triggerRect.left +
            (triggerRect.width - contentRect.width) / 2 +
            alignOffset +
            scrollX;
        }
      } else {
        // For left/right sides, align vertically
        if (align === 'start') {
          top = triggerRect.top + alignOffset + scrollY;
        } else if (align === 'end') {
          top = triggerRect.bottom - contentRect.height - alignOffset + scrollY;
        } else {
          // center
          top =
            triggerRect.top +
            (triggerRect.height - contentRect.height) / 2 +
            alignOffset +
            scrollY;
        }
      }

      // Adjust for viewport boundaries
      let adjustedLeft = left - scrollX;
      let adjustedTop = top - scrollY;

      // Check right edge
      const rightEdge = adjustedLeft + contentRect.width;
      if (rightEdge > viewportWidth) {
        adjustedLeft -= rightEdge - viewportWidth;
      }

      // Check left edge
      if (adjustedLeft < 0) {
        adjustedLeft = 0;
      }

      // Check bottom edge
      const bottomEdge = adjustedTop + contentRect.height;
      if (bottomEdge > viewportHeight) {
        adjustedTop -= bottomEdge - viewportHeight;
      }

      // Check top edge
      if (adjustedTop < 0) {
        adjustedTop = 0;
      }

      setPosition({
        top: adjustedTop + scrollY,
        left: adjustedLeft + scrollX,
      });
      setIsPositionCalculated(true);
    };

    // Wait for content to be rendered and measured
    // Use multiple RAFs to ensure content is fully rendered
    requestAnimationFrame(() => {
      requestAnimationFrame(calculatePosition);
    });
  }, [open, side, align, sideOffset, alignOffset]);

  // Handle click outside
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        contentRef.current &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    // Add listeners with slight delay to avoid immediate closing
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, setOpen]);

  // Update position on scroll
  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      if (triggerRef.current) {
        const triggerRect = triggerRef.current.getBoundingClientRect();
        const scrollX = window.scrollX || window.pageXOffset;
        const scrollY = window.scrollY || window.pageYOffset;

        let top = 0;
        let left = 0;

        if (side === 'bottom') {
          top = triggerRect.bottom + sideOffset + scrollY;
        } else if (side === 'top') {
          const contentHeight =
            contentRef.current?.getBoundingClientRect().height || 200;
          top = triggerRect.top - contentHeight - sideOffset + scrollY;
        }

        if (side === 'bottom' || side === 'top') {
          if (align === 'start') {
            left = triggerRect.left + alignOffset + scrollX;
          } else if (align === 'end') {
            const contentWidth =
              contentRef.current?.getBoundingClientRect().width || 150;
            left = triggerRect.right - contentWidth - alignOffset + scrollX;
          }
        }

        setPosition({ top, left });
      }
    };

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, side, align, sideOffset, alignOffset]);

  // Clone trigger and add onClick handler to toggle dropdown
  const triggerWithClick = React.isValidElement(trigger)
    ? React.cloneElement(
        trigger as React.ReactElement<{
          onClick?: (e: React.MouseEvent) => void;
        }>,
        {
          onClick: (e: React.MouseEvent) => {
            e.stopPropagation();
            setOpen(!open);
            // Call original onClick if it exists
            const originalProps = trigger as React.ReactElement<{
              onClick?: (e: React.MouseEvent) => void;
            }>;
            if (originalProps.props?.onClick) {
              originalProps.props.onClick(e);
            }
          },
        }
      )
    : trigger;

  return (
    <>
      <div ref={triggerRef} className="inline-block">
        {triggerWithClick}
      </div>
      {open &&
        typeof window !== 'undefined' &&
        createPortal(
          <div
            ref={contentRef}
            className={cn(
              'fixed z-[100] min-w-[8rem] rounded-md border bg-white p-1 text-foreground shadow-md',
              'transition-all duration-200 ease-out',
              className
            )}
            style={{
              top: `${position.top}px`,
              left: `${position.left}px`,
              opacity: open && isPositionCalculated ? 1 : 0,
              transform:
                open && isPositionCalculated
                  ? 'scale(1) translateY(0)'
                  : 'scale(0.95) translateY(-4px)',
              pointerEvents: open && isPositionCalculated ? 'auto' : 'none',
              visibility: open && isPositionCalculated ? 'visible' : 'hidden',
              transition: isPositionCalculated
                ? 'opacity 150ms ease-out, transform 150ms ease-out'
                : 'none',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </div>,
          document.body
        )}
    </>
  );
}

interface CustomDropdownMenuItemProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  variant?: 'default' | 'destructive';
}

export function CustomDropdownMenuItem({
  children,
  onClick,
  className,
  variant = 'default',
}: CustomDropdownMenuItemProps) {
  return (
    <div
      className={cn(
        'relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors',
        'hover:bg-gray-100 focus:bg-gray-100',
        variant === 'destructive' &&
          'text-red-600 hover:bg-red-50 focus:bg-red-50',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        className
      )}
      onClick={onClick}
      role="menuitem"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          // Create a synthetic mouse event for onClick handler
          const syntheticEvent = {
            ...e,
            type: 'click',
          } as unknown as React.MouseEvent;
          onClick?.(syntheticEvent);
        }
      }}
    >
      {children}
    </div>
  );
}
