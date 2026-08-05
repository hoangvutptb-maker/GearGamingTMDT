import {
  BadgeCheck,
  BadgePercent,
  Box,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Cpu,
  Gamepad2,
  Gift,
  Headphones,
  Heart,
  HousePlug,
  Keyboard,
  Laptop,
  MapPin,
  Menu,
  Monitor,
  Mouse,
  PackageSearch,
  Quote,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  Tag,
  Wrench,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AdminLayout from './AdminLayout'
import ProtectedRoute from './ProtectedRoute'
import { applyVoucher as applyVoucherCode, cancelOrder as cancelCustomerOrder, createTicket, getCart, getCurrentUser, getOrders, getProducts, getTickets, loginUser, placeOrder, registerUser, saveCart as saveCartApi, updateTicket } from './lib/api'
import './App.css'

const categories = [
  { icon: Laptop, name: 'Laptop', slug: 'laptop', desc: 'Laptop văn phòng, đồ họa và học tập' },
  { icon: Laptop, name: 'Laptop Gaming', slug: 'laptop-gaming', desc: 'Laptop gaming hiệu năng cao' },
  { icon: Cpu, name: 'PC GEARMAX', slug: 'pc-gvn', desc: 'PC build sẵn theo ngân sách' },
  { icon: Cpu, name: 'Main, CPU, VGA', slug: 'linh-kien', desc: 'Linh kiện nâng cấp cấu hình' },
  { icon: Box, name: 'Case, Nguồn, Tản', slug: 'case-nguon-tan', desc: 'Vỏ case, PSU, tản nhiệt' },
  { icon: PackageSearch, name: 'Ổ cứng, RAM, Thẻ nhớ', slug: 'luu-tru-ram', desc: 'RAM, SSD, thẻ nhớ chính hãng' },
  { icon: Headphones, name: 'Loa, Micro, Webcam', slug: 'streaming', desc: 'Thiết bị làm việc và stream' },
  { icon: Monitor, name: 'Màn hình', slug: 'man-hinh', desc: 'Màn hình gaming, đồ họa, văn phòng' },
  { icon: Keyboard, name: 'Bàn phím', slug: 'ban-phim', desc: 'Bàn phím cơ, low profile, custom' },
  { icon: Mouse, name: 'Chuột + Lót chuột', slug: 'chuot-lot-chuot', desc: 'Chuột gaming và mousepad' },
  { icon: Headphones, name: 'Tai Nghe', slug: 'tai-nghe', desc: 'Tai nghe gaming, wireless, in-ear' },
  { icon: HousePlug, name: 'Ghế - Bàn', slug: 'ghe-ban', desc: 'Bàn ghế setup góc máy' },
  { icon: Wrench, name: 'Phần mềm, mạng', slug: 'phan-mem-mang', desc: 'Thiết bị mạng và bản quyền' },
  { icon: Gamepad2, name: 'Handheld, Console', slug: 'console', desc: 'Console, tay cầm, handheld' },
  { icon: Gamepad2, name: 'Phụ kiện (Hub, sạc, cáp...)', slug: 'phu-kien', desc: 'Hub, cáp, sạc, phụ kiện setup' },
  { icon: Gift, name: 'Dịch vụ và thông tin khác', slug: 'dich-vu', desc: 'Dịch vụ kỹ thuật và bảo hành' },
]

const quickServices = [
  { icon: Tag, text: 'BUILD PC tặng màn hình 240Hz' },
  { icon: RotateCcw, text: 'Thu cũ' },
  { icon: BadgePercent, text: 'Tin tức' },
  { icon: Wrench, text: 'Dịch vụ kỹ thuật tại nhà' },
  { icon: Gift, text: 'Thu cũ đổi mới' },
  { icon: ShieldCheck, text: 'Tra cứu bảo hành' },
]

const onlineImages = {
  heroPc:
    'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1400&q=90',
  buildPc:
    'https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&w=900&q=88',
  keyboard:
    'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=900&q=88',
  laptopGaming:
    'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=88',
  laptopOffice:
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=88',
  pcRgb:
    'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=900&q=90',
  headset:
    'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=88',
  mouse:
    'https://images.unsplash.com/photo-1629429407759-01cd3d7cfb38?auto=format&fit=crop&w=900&q=88',
  monitor:
    'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=88',
  setup:
    'https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?auto=format&fit=crop&w=1400&q=90',
  category:
    'https://images.unsplash.com/photo-1593640495253-23196b27a87f?auto=format&fit=crop&w=1000&q=88',
}

const tiles = [
  {
    className: 'tile-keyboard',
    title: 'Phím Cơ',
    caption: 'Giảm đến',
    value: '26%',
    image: onlineImages.keyboard,
  },
  {
    className: 'tile-laptop',
    title: 'Laptop Gaming',
    caption: 'RTX 50 Series',
    value: 'Trả góp 0%',
    image: onlineImages.laptopGaming,
  },
  {
    className: 'tile-office',
    title: 'Laptop Office',
    caption: 'Mỏng nhẹ',
    value: 'Chỉ từ 9tr',
    image: onlineImages.laptopOffice,
  },
  {
    className: 'tile-pc',
    title: 'PC i5/5060',
    caption: 'Giá chỉ từ',
    value: '23.000.000đ',
    image: onlineImages.pcRgb,
  },
  {
    className: 'tile-headset',
    title: 'Flash Sale',
    caption: 'Gaming Gear',
    value: 'Từ 99K',
    image: onlineImages.headset,
  },
  {
    className: 'tile-mouse',
    title: 'Gaming Mouse',
    caption: 'Siêu nhẹ',
    value: 'Giảm 35%',
    image: onlineImages.mouse,
  },
]

function Header({ cartCount, currentUser, membership, searchValue, onSearchChange, onHome, onOpenAuth, onLogout, onOpenCart, onOpenWishlist, onTrackOrders, onSelectCategory, wishlistCount, onSearchSubmit }) {
  const [categoryOpen, setCategoryOpen] = useState(false)
  const categoryNavRef = useRef(null)

  useEffect(() => {
    const closeMenu = (event) => {
      if (!categoryNavRef.current?.contains(event.target)) setCategoryOpen(false)
    }
    document.addEventListener('pointerdown', closeMenu)
    return () => document.removeEventListener('pointerdown', closeMenu)
  }, [])

  return (
    <header className="gvn-header">
      <div className="top-campaign">
        <div className="top-campaign-inner">
          <span>MUA PC</span>
          <strong>GEARMAX</strong>
          <b>TẶNG MÀN OLED 240HZ</b>
        </div>
      </div>

      <div className="main-header">
        <div className="shop-container header-row">
          <a className="logo" href="#" onClick={onHome}>
            <img src="/gearmax-logo.png" alt="GearMax" />
          </a>

          <div className={`category-nav ${categoryOpen ? 'open' : ''}`} ref={categoryNavRef} onMouseEnter={() => setCategoryOpen(true)} onMouseLeave={() => setCategoryOpen(false)}>
            <button className="category-btn" type="button" aria-expanded={categoryOpen} onClick={() => setCategoryOpen((value) => !value)}>
              <Menu size={27} />
              <span>Danh mục</span>
              <ChevronRight className="category-toggle-icon" size={16} />
            </button>
            <div className="mega-category-menu">
              <div className="mega-category-head"><div><span>Khám phá sản phẩm</span><strong>Tất cả danh mục</strong></div><small>{categories.length} nhóm sản phẩm</small></div>
              <div className="mega-category-grid">
                {categories.map(({ icon: Icon, name, slug, desc }) => <a href={`#${slug}`} key={slug} onClick={(event) => { event.preventDefault(); setCategoryOpen(false); onSelectCategory && onSelectCategory(slug) }}><span><Icon size={20} strokeWidth={1.7} /></span><div><strong>{name}</strong><small>{desc}</small></div><ChevronRight size={15} /></a>)}
              </div>
            </div>
          </div>

          <form
            className="search-form"
            onSubmit={(event) => {
              event.preventDefault()
              onSearchSubmit && onSearchSubmit(searchValue)
            }}
          >
            <input
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Bạn cần tìm gì?"
              aria-label="Tìm kiếm sản phẩm"
            />
            <button className="search-submit" type="submit" aria-label="Tìm kiếm">
              <Search size={25} />
            </button>
          </form>

          <nav className="header-actions">
            <a href="tel:0583863888">
              <Headphones size={27} />
              <span>
                Hotline
                <strong>058.3863.888</strong>
              </span>
            </a>
            <a href="#">
              <MapPin size={29} />
              <span>
                Hệ thống
                <strong>Showroom</strong>
              </span>
            </a>
            <a href="#orders" onClick={(event) => { event.preventDefault(); onTrackOrders && onTrackOrders() }}>
              <PackageSearch size={28} />
              <span>
                Tra cứu
                <strong>đơn hàng</strong>
              </span>
            </a>
            <a
              className="wishlist-link"
              href="#wishlist"
              onClick={(event) => {
                event.preventDefault()
                onOpenWishlist && onOpenWishlist()
              }}
            >
              <Heart size={24} />
              <span>
                Yêu thích
                <strong>{wishlistCount || 0}</strong>
              </span>
            </a>
            <a
              className="cart-link"
              href="#cart"
              onClick={(event) => {
                event.preventDefault()
                onOpenCart()
              }}
            >
              <ShoppingCart size={29} />
              <i>{cartCount}</i>
              <span>
                Giỏ
                <strong>hàng</strong>
              </span>
            </a>
            {currentUser ? (
              <button className="account-btn logged-in" type="button" onClick={onLogout}>
                <CircleUserRound size={29} />
                <span>
                  <span className="account-name-row">
                    <b>{currentUser.fullname}</b>
                    <em className={`header-member-badge ${membership?.className || 'silver'}`}>{membership?.shortName || 'Bạc'}</em>
                  </span>
                  <strong>Đăng xuất</strong>
                </span>
              </button>
            ) : (
              <button className="account-btn" type="button" onClick={onOpenAuth}>
              <CircleUserRound size={29} />
              <span>
                Đăng
                <strong>nhập</strong>
              </span>
              </button>
            )}
          </nav>
        </div>
      </div>

      <div className="service-nav">
        <div className="shop-container service-row">
          {quickServices.map(({ icon: Icon, text }) => (
            <a href="#" key={text}>
              <Icon size={22} />
              {text}
            </a>
          ))}
        </div>
      </div>
    </header>
  )
}

function AuthModal({ mode, onClose, onLogin, onSwitchMode }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isRegister = mode === 'register'

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const email = form.email.trim().toLowerCase()
    const password = form.password.trim()

    if (!email || !password) {
      setMessage('Vui lòng nhập email và mật khẩu.')
      return
    }

    if (isRegister) {
      if (!form.name.trim() || !form.phone.trim()) {
        setMessage('Vui lòng nhập họ tên và số điện thoại.')
        return
      }

      if (password.length < 6) {
        setMessage('Mật khẩu cần ít nhất 6 ký tự.')
        return
      }

      if (password !== form.confirmPassword.trim()) {
        setMessage('Mật khẩu xác nhận chưa khớp.')
        return
      }

      setIsSubmitting(true)
      try {
        const response = await registerUser({ fullname: form.name.trim(), phone: form.phone.trim(), email, password })
        onLogin({ ...response.user, token: response.token })
      } catch (error) {
        setMessage(error.message)
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    setIsSubmitting(true)
    try {
      const response = await loginUser({ email, password })
      onLogin({ ...response.user, token: response.token })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-overlay" role="dialog" aria-modal="true">
      <div className="auth-card">
        <button className="auth-close" type="button" onClick={onClose}>
          ×
        </button>
        <div className="auth-head">
          <span>GEARMAX</span>
          <h2>{isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}</h2>
          <p>
            {isRegister
              ? 'Lưu thông tin mua hàng, bảo hành và đơn hàng của bạn.'
              : 'Đăng nhập để theo dõi đơn hàng và nhận ưu đãi riêng.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label>
                Họ và tên
                <input
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Nguyễn Văn A"
                />
              </label>
              <label>
                Số điện thoại
                <input
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  placeholder="0901234567"
                />
              </label>
            </>
          )}
          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder="email@example.com"
            />
          </label>
          <label>
            Mật khẩu
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              placeholder="Tối thiểu 6 ký tự"
            />
          </label>
          {isRegister && (
            <label>
              Nhập lại mật khẩu
              <input
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={updateField}
                placeholder="Nhập lại mật khẩu"
              />
            </label>
          )}

          {message && <div className="auth-message">{message}</div>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang xử lý...' : isRegister ? 'Đăng ký' : 'Đăng nhập'}
          </button>
        </form>

        <div className="auth-switch">
          {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
          <button
            type="button"
            onClick={() => {
              setMessage('')
              setForm({
                name: '',
                email: '',
                phone: '',
                password: '',
                confirmPassword: '',
              })
              onSwitchMode(isRegister ? 'login' : 'register')
            }}
          >
            {isRegister ? 'Đăng nhập ngay' : 'Đăng ký ngay'}
          </button>
        </div>
      </div>
    </div>
  )
}

function CategoryMenu({ activeSlug, onSelect }) {
  return (
    <aside className="category-menu">
      {categories.map(({ icon: Icon, name, slug }) => (
        <a
          className={activeSlug === slug ? 'active' : ''}
          href={`#${slug}`}
          key={name}
          onClick={(event) => {
            event.preventDefault()
            onSelect(slug)
          }}
        >
          <Icon size={23} strokeWidth={1.8} />
          <span>{name}</span>
          <ChevronRight size={19} />
        </a>
      ))}
    </aside>
  )
}

function HeroBanner() {
  return (
    <section className="hero-banner">
      <div className="hero-copy">
        <span>GEARMAX</span>
        <h1>
          LÊN ĐỈNH
          <b>TẶNG MÀN</b>
        </h1>
        <p>Trên đỉnh núi có dàn PC xanh cực cháy</p>
        <div className="price-badge">
          build PC i7 <strong>16tr</strong>
        </div>
        <small>Giảm thêm 2% tới đa 500K dành cho HSSV</small>
      </div>
      <img
        src={onlineImages.heroPc}
        alt="Thùng PC gaming"
      />
    </section>
  )
}

function PromoTile({ tile }) {
  return (
    <a className={`promo-tile ${tile.className}`} href="#">
      <div>
        <span>{tile.caption}</span>
        <h2>{tile.title}</h2>
        <strong>{tile.value}</strong>
      </div>
      <img src={tile.image} alt={tile.title} />
    </a>
  )
}

function PremiumLanding() {
  return (
    <section className="shop-container premium-landing">
      <div className="premium-hero-card">
        <div>
          <span className="premium-pill">Mua sắm đỉnh cao</span>
          <h2>Thiết bị gaming và workstation được tuyển chọn cho trải nghiệm tối ưu.</h2>
          <p>Nhận ưu đãi riêng, giao hàng nhanh và tư vấn cấu hình theo nhu cầu từ esports đến sáng tạo nội dung.</p>
          <div className="premium-hero-actions">
            <button type="button">Khám phá bộ sưu tập</button>
            <button type="button" className="ghost">Tư vấn cấu hình</button>
          </div>
        </div>
        <div className="premium-stats">
          <div><strong>24/7</strong><span>Hỗ trợ khách hàng</span></div>
          <div><strong>2 năm</strong><span>Bảo hành sản phẩm</span></div>
          <div><strong>98%</strong><span>Đánh giá hài lòng</span></div>
        </div>
      </div>
      <div className="premium-feature-row">
        <div><ShieldCheck size={18} /> Bảo hành chính hãng</div>
        <div><RotateCcw size={18} /> Đổi trả trong 7 ngày</div>
        <div><MapPin size={18} /> Showroom trên toàn quốc</div>
      </div>
    </section>
  )
}

function MainHome({ activeSlug, onSelect }) {
  return (
    <main className="home-wrap">
      <div className="shop-container content-grid">
        <CategoryMenu activeSlug={activeSlug} onSelect={onSelect} />
        <div className="banner-grid">
          <HeroBanner />
          <PromoTile tile={tiles[0]} />
          {tiles.slice(1, 4).map((tile) => (
            <PromoTile tile={tile} key={tile.title} />
          ))}
        </div>
      </div>
      <PremiumLanding />
    </main>
  )
}

const testimonials = [
  {
    name: 'Hoàng Anh',
    role: 'CEO Ligo Group',
    quote: 'Đội ngũ GearMax hỏi rất kỹ nhu cầu trước khi tư vấn. Bộ máy bàn giao gọn, đi dây đẹp và chạy ổn định ngay từ ngày đầu; đây là cách phục vụ khiến doanh nghiệp yên tâm hợp tác lâu dài.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Phùng Thanh Độ',
    role: 'Streamer',
    quote: 'Máy stream phải chạy nhiều tác vụ liên tục nên độ ổn định là quan trọng nhất. Cấu hình GearMax cân khá chuẩn, hiệu năng đúng nhu cầu và hỗ trợ kỹ thuật phản hồi nhanh, không vòng vo.',
    image: 'https://st.quantrimang.com/photos/image/2024/09/17/Mixi-Tu-Thien-700.jpg',
  },
  {
    name: 'Đặng Tiến Hoàng (ViruSs)',
    role: 'Đối tác GearMax',
    quote: 'Điều tôi đánh giá cao là GearMax không chạy theo thông số cho đẹp. Mỗi cấu hình đều được tối ưu theo trải nghiệm thực tế, từ chơi game, sáng tạo nội dung đến khả năng nâng cấp về sau.',
    image: 'https://cafebiz.cafebizcdn.vn/thumb_w/1200/pr/2020/1597117915624-28-0-653-1000-crop-1597117930837-63732742116138.jpg',
  },
  {
    name: 'Nguyễn Hòa Bình',
    role: 'CEO NextTech',
    quote: 'Một thương hiệu công nghệ tốt cần minh bạch, tốc độ và trách nhiệm sau bán hàng. Trải nghiệm của tôi với GearMax cho thấy đội ngũ đang làm nghiêm túc cả ba điều đó.',
    image: 'https://media.licdn.com/dms/image/v2/D5622AQEYPeccgtVtGQ/feedshare-image-high-res/feedshare-image-high-res/0/1733800218396?e=2147483647&v=beta&t=HXk46cLUVma3dKHxfd2Hk2CXzPTwCgJDlo6mMMdTD00',
  },
  {
    name: 'Thư Đan Nguyễn',
    role: 'Diễn viên',
    quote: 'Mình không rành thông số nhưng được giải thích rất dễ hiểu và không bị tư vấn quá nhu cầu. Máy đẹp, vận hành êm, giao đúng hẹn và các bạn còn hướng dẫn sử dụng rất tận tình.',
    image: 'https://nguoinoitieng.tv/images/nnt/106/0/bjm4.jpg',
  },
]

function TestimonialCarousel() {
  const [active, setActive] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState(0)
  const startX = useRef(0)
  const dragX = useRef(0)
  const count = testimonials.length
  const move = (direction) => setActive((current) => (current + direction + count) % count)

  useEffect(() => {
    if (dragging) return undefined
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % count)
    }, 5200)
    return () => window.clearInterval(timer)
  }, [count, dragging])

  const handlePointerDown = (event) => {
    startX.current = event.clientX
    dragX.current = event.clientX
    setDragging(true)
    setDragOffset(0)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event) => {
    if (!dragging) return
    dragX.current = event.clientX
    setDragOffset(Math.max(-150, Math.min(150, dragX.current - startX.current)))
  }

  const handlePointerUp = () => {
    const distance = dragX.current - startX.current
    if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1)
    setDragging(false)
    setDragOffset(0)
  }

  const visibleCards = [-1, 0, 1].map((offset) => ({
    offset,
    index: (active + offset + count) % count,
  }))

  return (
    <section className="shop-container testimonial-section" aria-label="Phản hồi khách hàng">
      <div className="testimonial-heading">
        <span>Khách hàng nói gì?</span>
        <h2>Trải nghiệm thật cùng GearMax</h2>
      </div>
      <div
        className={`testimonial-stage${dragging ? ' is-dragging' : ''}`}
        style={{ '--testimonial-drag': `${dragOffset}px` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => { setDragging(false); setDragOffset(0) }}
      >
        {visibleCards.map(({ offset, index }) => {
          const item = testimonials[index]
          return (
            <article
              className={`testimonial-card position-${offset === 0 ? 'center' : offset < 0 ? 'left' : 'right'}`}
              key={item.name}
              onClick={() => offset !== 0 && setActive(index)}
            >
              <Quote className="testimonial-quote-icon" size={34} />
              <div className="testimonial-person">
                <img src={item.image} alt={item.name} draggable="false" />
                <div><strong>{item.name}</strong><span>{item.role}</span></div>
              </div>
              <div className="testimonial-stars" aria-label="5 trên 5 sao">
                {[0, 1, 2, 3, 4].map((star) => <Star key={star} size={15} fill="currentColor" />)}
              </div>
              <p>“{item.quote}”</p>
            </article>
          )
        })}
        <button className="testimonial-arrow previous" type="button" onClick={(event) => { event.stopPropagation(); move(-1) }} aria-label="Phản hồi trước"><ChevronLeft /></button>
        <button className="testimonial-arrow next" type="button" onClick={(event) => { event.stopPropagation(); move(1) }} aria-label="Phản hồi tiếp theo"><ChevronRight /></button>
      </div>
      <div className="testimonial-dots">
        {testimonials.map((item, index) => (
          <button type="button" className={index === active ? 'active' : ''} key={item.name} onClick={() => setActive(index)} aria-label={`Xem phản hồi của ${item.name}`} />
        ))}
      </div>
    </section>
  )
}

function AdCarousel() {
  const slides = [
    {
      title: 'Sắm laptop xanh hè',
      text: 'Tặng voucher gear đến 1 triệu',
      cta: 'Xem ưu đãi',
      image:
        onlineImages.laptopGaming,
    },
    {
      title: 'Build PC theo game',
      text: 'Tối ưu FPS cho Valorant, CS2, PUBG',
      cta: 'Tư vấn cấu hình',
      image:
        onlineImages.buildPc,
    },
    {
      title: 'Nâng cấp góc máy',
      text: 'Chuột nhẹ, phím cơ, tai nghe wireless',
      cta: 'Mua gaming gear',
      image:
        onlineImages.setup,
    },
  ]

  return (
    <section className="shop-container ad-carousel">
      <div className="ad-track">
        {[...slides, ...slides].map((slide, index) => (
          <article className="ad-slide" key={`${slide.title}-${index}`}>
            <div>
              <span>Khuyến mãi nổi bật</span>
              <h2>{slide.title}</h2>
              <p>{slide.text}</p>
              <button type="button">{slide.cta}</button>
            </div>
            <img src={slide.image} alt={slide.title} />
          </article>
        ))}
      </div>
    </section>
  )
}

function matchesProductCategory(product, slug) {
  const category = normalizeText(product.category || '')
  const name = normalizeText(product.name || '')
  const containsAny = (value, terms) => terms.some((term) => value.includes(term))
  const isMacBook = containsAny(name, ['macbook', 'mac book'])
  const rules = {
    laptop: () => isMacBook || (containsAny(category, ['laptop', 'notebook']) && !category.includes('gaming')),
    'laptop-gaming': () => !isMacBook && (category.includes('laptop gaming') || (category.includes('laptop') && containsAny(name, ['gaming', 'rog', 'legion', 'raider', 'predator', 'alienware', 'omen', 'aorus', 'tuf', 'loq', 'katana', 'nitro']))),
    'pc-gvn': () => containsAny(category, ['pc gearmax', 'pc gvn', 'pc gaming', 'may tinh bo', 'desktop']) || /^(pc|may tinh bo)\b/.test(name),
    'linh-kien': () => containsAny(category, ['main', 'cpu', 'vga', 'mainboard', 'bo mach', 'card do hoa', 'linh kien']),
    'case-nguon-tan': () => containsAny(category, ['case', 'nguon', 'psu', 'tan nhiet']),
    'luu-tru-ram': () => containsAny(category, ['o cung', 'ssd', 'hdd', 'ram', 'the nho', 'luu tru']),
    streaming: () => containsAny(category, ['loa', 'micro', 'webcam', 'streaming']),
    'man-hinh': () => !isMacBook && containsAny(category, ['man hinh', 'monitor']),
    'ban-phim': () => containsAny(category, ['ban phim', 'keyboard']),
    'chuot-lot-chuot': () => containsAny(category, ['chuot', 'mouse', 'lot chuot', 'mousepad']),
    'tai-nghe': () => containsAny(category, ['tai nghe', 'headphone', 'headset']),
    'ghe-ban': () => containsAny(category, ['ghe', 'ban gaming', 'desk']),
    'phan-mem-mang': () => containsAny(category, ['phan mem', 'mang', 'router', 'wifi']),
    console: () => containsAny(category, ['console', 'handheld', 'tay cam']),
    'phu-kien': () => containsAny(category, ['phu kien', 'hub', 'sac', 'cap']),
    'dich-vu': () => containsAny(category, ['dich vu', 'bao hanh']),
  }
  return rules[slug]?.() || false
}

function CategoryPage({ slug, products, onAddToCart, onSelect, onViewProduct, onToggleWishlist, wishlistItems }) {
  const category = useMemo(
    () => categories.find((item) => item.slug === slug) || categories[0],
    [slug],
  )
  const categoryProducts = useMemo(
    () => (products || []).filter((product) => product.status !== 'hidden' && matchesProductCategory(product, slug)),
    [products, slug],
  )

  return (
    <main className="shop-container category-page">
      <CategoryMenu activeSlug={slug} onSelect={onSelect} />
      <section className="category-content">
        <div className="breadcrumb">Trang chủ / {category.name}</div>
        <div className="category-hero">
          <div>
            <span>Danh mục sản phẩm</span>
            <h1>{category.name}</h1>
            <p>{category.desc}. Chọn nhanh theo nhu cầu, ngân sách và thương hiệu.</p>
          </div>
          <img
            src={onlineImages.category}
            alt={category.name}
          />
        </div>
        <div className="category-toolbar">
          <button type="button">Tất cả</button>
          <button type="button">Bán chạy</button>
          <button type="button">Giảm giá</button>
          <button type="button">Hàng mới</button>
          <select defaultValue="popular">
            <option value="popular">Sắp xếp: Nổi bật</option>
            <option value="price-asc">Giá tăng dần</option>
            <option value="price-desc">Giá giảm dần</option>
          </select>
        </div>
        <div className="category-product-grid">
          {categoryProducts.length === 0 && <div className="category-empty"><PackageSearch size={34} /><strong>Danh mục đang được cập nhật</strong><p>GearMax chưa có sản phẩm phù hợp trong nhóm {category.name}.</p></div>}
          {categoryProducts.map((product, index) => (
            <article className={`product-card ${isProductOutOfStock(product) ? 'out-of-stock' : ''}`} key={`${product.name}-${index}`}>
              <div className="product-image">
                <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
                {isProductOutOfStock(product) ? <span className="sold-out-label">Hết hàng</span> : product.sale && <b>{product.sale}</b>}
              </div>
              <div className="product-body">
                <div className="product-meta-row">
                  <span className="product-badge">{product.isNew ? 'Mới' : 'Hot'}</span>
                  <button type="button" className={`wishlist-btn ${wishlistItems.some((item) => item.id === product.id) ? 'active' : ''}`} onClick={() => onToggleWishlist && onToggleWishlist(product)}>
                    <Heart size={16} />
                  </button>
                </div>
                <h3>{product.name}</h3>
                <div className="price">
                  <strong>{product.price}</strong>
                  <del>{product.oldPrice}</del>
                </div>
                <p className={isProductOutOfStock(product) ? 'stock-status sold-out' : 'stock-status'}>{isProductOutOfStock(product) ? <><Box size={16} /> Tạm hết hàng</> : <><BadgeCheck size={16} /> Có sẵn tại showroom</>}</p>
                <div className="product-actions">
                  <button type="button" className="btn-view" onClick={() => onViewProduct && onViewProduct(product)}>
                    Xem chi tiết
                  </button>
                  {!isProductOutOfStock(product) && <button type="button" className="btn-add" onClick={() => onAddToCart(product)}>
                    <ShoppingCart size={18} />
                    Thêm vào giỏ
                  </button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function FlashSaleCard({ product, onAddToCart, onViewProduct, onToggleWishlist, wishlistItems }) {
  const outOfStock = isProductOutOfStock(product)
  return <article className={`product-card ${outOfStock ? 'out-of-stock' : ''}`}>
    <div className="product-image"><img src={product.image} alt={product.name} loading="lazy" decoding="async" />{outOfStock ? <span className="sold-out-label">Hết hàng</span> : product.sale && <b>{product.sale}</b>}</div>
    <div className="product-body">
      <div className="product-meta-row"><span className="product-badge">Flash Sale</span><button type="button" className={`wishlist-btn ${wishlistItems.some((item) => item.id === product.id) ? 'active' : ''}`} onClick={() => onToggleWishlist(product)}><Heart size={16} /></button></div>
      <h3>{product.name}</h3><div className="price"><strong>{product.price}</strong><del>{product.oldPrice}</del></div>
      <p className={outOfStock ? 'stock-status sold-out' : 'stock-status'}>{outOfStock ? <><Box size={16} /> Tạm hết hàng</> : <><BadgeCheck size={16} /> Đang áp dụng Flash Sale</>}</p>
      <div className="product-actions"><button type="button" className="btn-view" onClick={() => onViewProduct(product)}>Xem chi tiết</button>{!outOfStock && <button type="button" className="btn-add" onClick={() => onAddToCart(product)}><ShoppingCart size={18} /> Thêm vào giỏ</button>}</div>
    </div>
  </article>
}

function ProductSection({ products, onAddToCart, onViewProduct, onToggleWishlist, wishlistItems, productFilter, onFilterChange, sortOrder, onSortChange }) {
  const getCountdown = () => {
    const now = new Date()
    const end = new Date(now)
    end.setHours(24, 0, 0, 0)
    const seconds = Math.max(0, Math.floor((end - now) / 1000))
    return [
      String(Math.floor(seconds / 86400)).padStart(2, '0'),
      String(Math.floor((seconds % 86400) / 3600)).padStart(2, '0'),
      String(Math.floor((seconds % 3600) / 60)).padStart(2, '0'),
      String(seconds % 60).padStart(2, '0'),
    ]
  }
  const [countdown, setCountdown] = useState(getCountdown)
  const flashSaleProducts = products.filter((product) => product.flashSale)
  const regularProducts = products.filter((product) => !product.flashSale)

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(getCountdown()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section className="shop-container product-section">
      {flashSaleProducts.length > 0 && <><div className="section-title">
        <h2>Deal gấp rút - bốc trúng phóc</h2>
        <div className="countdown">
          {countdown.map((value, index) => <span key={index}>{value}</span>)}
        </div>
      </div>
      <div className="product-row flash-sale-grid">{flashSaleProducts.map((product) => <FlashSaleCard key={product.id} product={product} onAddToCart={onAddToCart} onViewProduct={onViewProduct} onToggleWishlist={onToggleWishlist} wishlistItems={wishlistItems} />)}</div></>}
      <div className="featured-heading regular-products-heading">
        <span>Khám phá thêm</span>
        <h2>{flashSaleProducts.length > 0 ? 'Sản phẩm khác' : 'Sản phẩm nổi bật'}</h2>
      </div>
      <div className="product-toolbar">
        <div className="filter-chip-row">
          <button type="button" className={productFilter === 'all' ? 'filter-chip active' : 'filter-chip'} onClick={() => onFilterChange('all')}>Tất cả</button>
          <button type="button" className={productFilter === 'featured' ? 'filter-chip active' : 'filter-chip'} onClick={() => onFilterChange('featured')}>Bán chạy</button>
          <button type="button" className={productFilter === 'sale' ? 'filter-chip active' : 'filter-chip'} onClick={() => onFilterChange('sale')}>Giảm giá</button>
          <button type="button" className={productFilter === 'new' ? 'filter-chip active' : 'filter-chip'} onClick={() => onFilterChange('new')}>Hàng mới</button>
        </div>
        <select value={sortOrder} onChange={(event) => onSortChange(event.target.value)}>
          <option value="featured">Sắp xếp: Nổi bật</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
        </select>
      </div>
      <div className="product-row">
        {regularProducts.map((product) => (
          <article className={`product-card ${isProductOutOfStock(product) ? 'out-of-stock' : ''}`} key={product.name}>
            <div className="product-image">
              <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
              {isProductOutOfStock(product) ? <span className="sold-out-label">Hết hàng</span> : product.sale && <b>{product.sale}</b>}
            </div>
            <div className="product-body">
              <div className="product-meta-row">
                <span className="product-badge">{product.isNew ? 'Mới' : 'Hot'}</span>
                <button type="button" className={`wishlist-btn ${wishlistItems.some((item) => item.id === product.id) ? 'active' : ''}`} onClick={() => onToggleWishlist && onToggleWishlist(product)}>
                  <Heart size={16} />
                </button>
              </div>
              <h3>{product.name}</h3>
              <div className="price">
                <strong>{product.price}</strong>
                <del>{product.oldPrice}</del>
              </div>
              <p className={isProductOutOfStock(product) ? 'stock-status sold-out' : 'stock-status'}>{isProductOutOfStock(product) ? <><Box size={16} /> Tạm hết hàng</> : <><BadgeCheck size={16} /> Hàng chính hãng, bảo hành rõ ràng</>}</p>
              <div className="product-actions">
                <button type="button" className="btn-view" onClick={() => onViewProduct && onViewProduct(product)}>
                  Xem chi tiết
                </button>
                {!isProductOutOfStock(product) && <button type="button" className="btn-add" onClick={() => onAddToCart(product)}>
                  <ShoppingCart size={18} />
                  Thêm vào giỏ
                </button>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

function getProductTextValues(value) {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') return Object.values(value)
  return []
}

const searchAliases = {
  bp: 'ban phim',
  ck: 'chuot',
  cpu: 'cpu',
  lt: 'laptop',
  ltg: 'laptop gaming',
  mh: 'man hinh',
  pc: 'pc',
  ram: 'ram',
  ssd: 'ssd',
  tn: 'tai nghe',
  vga: 'vga',
}

function matchesProductSearch(product, searchValue) {
  const query = normalizeText(searchValue)
  if (!query) {
    return true
  }

  const productData = product && typeof product === 'object' ? product : {}
  const haystack = normalizeText([
    productData.name,
    productData.category,
    productData.description,
    ...getProductTextValues(productData.highlights),
    ...getProductTextValues(productData.specs),
  ].join(' '))
  const expandedQuery = searchAliases[query] || query

  return haystack.includes(expandedQuery) || expandedQuery.split(' ').every((term) => haystack.includes(term))
}

function parsePrice(price) {
  return Number(String(price).replace(/[^\d]/g, '')) || 0
}

function isProductOutOfStock(product) {
  return !Number.isFinite(Number(product?.stock)) || Number(product.stock) <= 0
}

function ProductDetailPage({ product, wishlistItems, onBack, onAddToCart, onToggleWishlist }) {
  const isWishlisted = wishlistItems.some((item) => item.id === product.id)
  const outOfStock = isProductOutOfStock(product)
  return (
    <main className="shop-container product-detail-shell">
      <button type="button" className="detail-back" onClick={onBack}>← Quay lại</button>
      <div className="product-detail-layout">
        <div className="product-detail-media">
          <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
          <div className="product-badge-row">
            <span className="product-badge">{product.isNew ? 'Mới' : 'Hot'}</span>
            <span className="product-badge accent">{product.sale}</span>
          </div>
        </div>
        <div className="product-detail-info">
          <div className="detail-eyebrow">Sản phẩm nổi bật</div>
          <h2>{product.name}</h2>
          <p className="detail-description">{product.description || 'Thiết kế hiện đại, hiệu năng ổn định và trải nghiệm mua sắm rõ ràng như một cửa hàng thương mại điện tử chuyên nghiệp.'}</p>
          <div className="detail-price-row">
            <strong>{product.price}</strong>
            <del>{product.oldPrice}</del>
          </div>
          <div className={`detail-stock ${outOfStock ? 'sold-out' : ''}`}>{outOfStock ? <><Box size={17} /> Sản phẩm tạm hết hàng</> : <><BadgeCheck size={17} /> Còn {product.stock} sản phẩm</>}</div>
          <div className="detail-spec-list">
            {getProductTextValues(product.highlights).map((item) => (
              <div key={item} className="detail-spec-item">
                <Sparkles size={14} />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="detail-actions">
            {!outOfStock && <button type="button" className="auth-submit" onClick={() => onAddToCart(product)}>Thêm vào giỏ</button>}
            <button type="button" className={`wishlist-btn ${isWishlisted ? 'active' : ''}`} onClick={() => onToggleWishlist(product)}>
              <Heart size={16} />
              {isWishlisted ? 'Đã yêu thích' : 'Yêu thích'}
            </button>
          </div>
        </div>
      </div>
      <div className="detail-info-grid">
        <div className="detail-card">
          <h3>Thông số nổi bật</h3>
          <ul>
            {getProductTextValues(product.specs).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className="detail-card">
          <h3>Điều kiện mua hàng</h3>
          <ul>
            <li>Bảo hành chính hãng 24 tháng</li>
            <li>Giao hàng trong 24 giờ tại nội thành</li>
            <li>Hỗ trợ đổi trả trong 7 ngày nếu lỗi từ nhà sản xuất</li>
          </ul>
        </div>
      </div>
    </main>
  )
}

function SearchResultsPage({ searchValue, products, isSearching, onBack, onSearch, onAddToCart, onViewProduct, onToggleWishlist, wishlistItems }) {
  const normalized = normalizeText(searchValue)
  const results = products.filter((product) => matchesProductSearch(product, searchValue))

  const suggestionChips = ['laptop', 'chuột', 'màn hình', 'bàn phím', 'tai nghe']

  return (
    <main className="shop-container search-results-shell">
      <button type="button" className="detail-back" onClick={onBack}>← Quay lại</button>
      <div className="auth-card search-results-card">
        <div className="search-results-head">
          <div>
            <span className="search-results-eyebrow">Kết quả tìm kiếm</span>
            <h2>{normalized ? `Tìm thấy ${results.length} sản phẩm cho “${searchValue.trim()}”` : 'Nhập từ khóa để bắt đầu tìm kiếm'}</h2>
            <p>Khám phá các sản phẩm phù hợp với nhu cầu của bạn trong hệ sinh thái GearMax.</p>
            {isSearching ? <p className="search-results-loading">Đang cập nhật kết quả...</p> : null}
          </div>
          {normalized ? (
            <div className="search-keyword">
              Từ khóa: {searchValue.trim()}
            </div>
          ) : null}
        </div>

        {normalized && results.length === 0 ? (
          <div className="search-empty">
            <strong>Không tìm thấy sản phẩm phù hợp</strong>
            <p>Hãy thử từ khóa khác như “laptop”, “chuột” hoặc “màn hình”.</p>
            <div>
              {suggestionChips.map((chip) => (
                <button key={chip} type="button" onClick={() => onSearch(chip)}>
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {results.length > 0 ? (
          <div className="product-row results-grid">
            {results.map((product) => (
              <article className={`product-card ${isProductOutOfStock(product) ? 'out-of-stock' : ''}`} key={product.id}>
                <div className="product-image">
                  <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
                  {isProductOutOfStock(product) ? <span className="sold-out-label">Hết hàng</span> : product.sale && <b>{product.sale}</b>}
                </div>
                <div className="product-body">
                  <div className="product-meta-row">
                    <span className="product-badge">{product.isNew ? 'Mới' : 'Hot'}</span>
                    <button type="button" className={`wishlist-btn ${wishlistItems.some((item) => item.id === product.id) ? 'active' : ''}`} onClick={() => onToggleWishlist(product)}>
                      <Heart size={16} />
                    </button>
                  </div>
                  <h3>{product.name}</h3>
                  <div className="price">
                    <strong>{product.price}</strong>
                    <del>{product.oldPrice}</del>
                  </div>
                  <div className="product-actions">
                    <button type="button" className="btn-view" onClick={() => onViewProduct(product)}>Xem chi tiết</button>
                    {!isProductOutOfStock(product) && <button type="button" className="btn-add" onClick={() => onAddToCart(product)}>
                      <ShoppingCart size={18} />
                      Thêm vào giỏ
                    </button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </main>
  )
}

function CheckoutSuccessPage({ order, onContinue, onViewOrders }) {
  const bankPayment = order?.paymentMethod === 'bank' ? order.payment : null
  const isBankPaymentPaid = bankPayment?.status === 'paid'

  return (
    <main className="shop-container checkout-success-shell">
      <div className="success-card">
        <div className="success-icon">✓</div>
        <span className="detail-eyebrow">Đặt hàng thành công</span>
        <h2>Cảm ơn bạn đã mua sắm tại GearMax</h2>
        <p>Đơn hàng của bạn đã được tiếp nhận và sẽ được xử lý trong thời gian sớm nhất.</p>
        <div className="success-summary">
          <div>
            <span>Mã đơn hàng</span>
            <strong>{order?.id?.slice(0, 8) || 'GEARMAX-001'}</strong>
          </div>
          <div>
            <span>Tổng thanh toán</span>
            <strong>{order?.total?.toLocaleString('vi-VN') || '0'}đ</strong>
          </div>
        </div>
        {bankPayment?.configured && isBankPaymentPaid && (
          <section className="bank-payment-confirmed" role="status" aria-live="polite">
            <div className="bank-payment-confirmed-icon"><BadgeCheck size={42} /></div>
            <div>
              <span className="detail-eyebrow">THANH TOÁN THÀNH CÔNG</span>
              <h3>Đơn hàng đã được xác nhận</h3>
              <p>GearMax đã nhận đủ {order.total.toLocaleString('vi-VN')}đ qua SePay và đang xử lý đơn hàng của bạn.</p>
            </div>
          </section>
        )}
        {bankPayment?.configured && !isBankPaymentPaid && (
          <section className="bank-payment-card" aria-label="Thanh toán chuyển khoản bằng mã QR">
            <div className="bank-payment-qr">
              <img src={bankPayment.qrUrl} alt={`Mã QR thanh toán đơn ${order.id.slice(0, 8)}`} />
            </div>
            <div className="bank-payment-info">
              <span className="detail-eyebrow">QUÉT QR ĐỂ THANH TOÁN</span>
              <h3>{order.total.toLocaleString('vi-VN')}đ</h3>
              <p>Mở ứng dụng ngân hàng, quét mã và giữ nguyên số tiền cùng nội dung chuyển khoản.</p>
              <dl>
                <div><dt>Ngân hàng</dt><dd>{bankPayment.bank}</dd></div>
                <div><dt>Số tài khoản</dt><dd>{bankPayment.accountNumber}</dd></div>
                {bankPayment.accountHolder && <div><dt>Chủ tài khoản</dt><dd>{bankPayment.accountHolder}</dd></div>}
                <div><dt>Nội dung</dt><dd>{bankPayment.transferContent}</dd></div>
              </dl>
              <small>Đơn hàng sẽ được xác nhận tự động sau khi SePay nhận được giao dịch.</small>
            </div>
          </section>
        )}
        {bankPayment && !bankPayment.configured && (
          <div className="bank-payment-warning">
            Chưa cấu hình tài khoản nhận tiền. Hãy thêm thông tin SePay vào file môi trường của máy chủ.
          </div>
        )}
        <div className="detail-actions">
          <button type="button" className="auth-submit" onClick={onContinue}>Tiếp tục mua sắm</button>
          <button type="button" onClick={onViewOrders}>Xem đơn hàng</button>
        </div>
      </div>
    </main>
  )
}

function WishlistPage({ items, onBack, onAddToCart, onAddManyToCart, onRemove, onViewProduct }) {
  const [selectedIds, setSelectedIds] = useState([])

  const toggleSelected = (id) => {
    setSelectedIds((current) => current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id])
  }

  const availableItems = items.filter((item) => !isProductOutOfStock(item))
  const selectedItems = availableItems.filter((item) => selectedIds.includes(item.id))

  return (
    <main className="shop-container wishlist-shell">
      <button type="button" className="detail-back" onClick={onBack}>← Quay lại</button>
      <div className="auth-card wishlist-page-card">
        <div className="auth-head">
          <span>Danh sách yêu thích</span>
          <h2>Sản phẩm bạn đã lưu</h2>
          <p>Quản lý các mặt hàng bạn muốn xem lại sau.</p>
        </div>
        {items.length === 0 ? (
          <div className="empty-wishlist">Bạn chưa lưu sản phẩm nào.</div>
        ) : (
          <div className="wishlist-grid">
            {items.map((product) => (
              <div key={product.id} className={`wishlist-card ${isProductOutOfStock(product) ? 'out-of-stock' : ''}`}>
                <label className="wishlist-select" aria-label={`Chọn ${product.name}`}>
                  <input type="checkbox" disabled={isProductOutOfStock(product)} checked={selectedIds.includes(product.id)} onChange={() => toggleSelected(product.id)} />
                  <span>✓</span>
                </label>
                <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
                <div className="wishlist-product-info">
                  <h3>{product.name}</h3>
                  <span className={`wishlist-stock ${isProductOutOfStock(product) ? 'sold-out' : ''}`}>{isProductOutOfStock(product) ? <><Box size={15} /> Hết hàng</> : <><BadgeCheck size={15} /> Sẵn sàng giao hàng</>}</span>
                </div>
                <p className="wishlist-price">{product.price}</p>
                <div className="detail-actions wishlist-actions">
                    {isProductOutOfStock(product) ? <button type="button" className="auth-submit" onClick={() => onViewProduct(product)}>Xem chi tiết</button> : <button type="button" className="auth-submit" onClick={() => onAddToCart(product)}>Thêm vào giỏ</button>}
                    <button type="button" className="wishlist-btn" onClick={() => onRemove(product)}><Trash2 size={16} /> Bỏ lưu</button>
                </div>
              </div>
            ))}
            <div className="wishlist-bulk-actions">
              <label>
                <input
                  type="checkbox"
                  checked={availableItems.length > 0 && selectedItems.length === availableItems.length}
                  onChange={() => setSelectedIds(selectedItems.length === availableItems.length ? [] : availableItems.map((item) => item.id))}
                />
                Chọn tất cả
              </label>
              <button type="button" disabled={!selectedItems.length} onClick={() => onAddManyToCart(selectedItems)}>
                Thêm {selectedItems.length || ''} sản phẩm đã chọn vào giỏ hàng
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

function getMembership(orders = []) {
  const spent = orders.filter((order) => order.status === 'completed').reduce((sum, order) => sum + Number(order.total || 0), 0)
  if (spent >= 100000000) return { name: 'Kim Cương', shortName: 'KC', className: 'diamond', next: null, spent }
  if (spent >= 10000000) return { name: 'Vàng', shortName: 'Vàng', className: 'gold', next: 100000000, spent }
  return { name: 'Bạc', shortName: 'Bạc', className: 'silver', next: 10000000, spent }
}

function AccountPage({ currentUser, orders, onBack, onCancelOrder, cancellingOrderId }) {
  const statusLabels = { pending: 'Chờ xử lý', processing: 'Đang xử lý', shipping: 'Đang giao', completed: 'Hoàn thành', cancelled: 'Đã hủy' }
  const membership = getMembership(orders)
  const spent = membership.spent
  return (
    <main className="shop-container account-shell">
      <div className="auth-card account-page-card">
        <div className="auth-head">
          <span>Tài khoản</span>
          <h2>Xin chào, {currentUser?.fullname}</h2>
          <p>Quản lý thông tin cá nhân và theo dõi đơn hàng của bạn.</p>
        </div>
        <div className="account-content">
          <div className="account-overview">
          <section className={`membership-card ${membership.className}`}>
            <div><span>Hạng thành viên</span><h3>{membership.name}</h3><p>Tổng chi tiêu hoàn thành: <strong>{spent.toLocaleString('vi-VN')}đ</strong></p></div>
            <div className="membership-levels"><span>Bạc · Mặc định</span><span>Vàng · 10 triệu</span><span>Kim Cương · 100 triệu</span></div>
            {membership.next && <small>Chi tiêu thêm {(membership.next - spent).toLocaleString('vi-VN')}đ để lên hạng tiếp theo.</small>}
          </section>
          <div className="account-profile-card">
            <span className="account-section-label">Hồ sơ khách hàng</span>
            <strong>Thông tin cá nhân</strong>
            <dl>
              <div><dt>Email</dt><dd>{currentUser?.email}</dd></div>
              <div><dt>Điện thoại</dt><dd>{currentUser?.phone || 'Chưa cập nhật'}</dd></div>
            </dl>
          </div>
          </div>
          <section className="order-history-section" id="order-tracking">
            <div className="order-history-heading">
              <div><span className="account-section-label">Đơn mua</span><h3>Theo dõi đơn hàng</h3></div>
              <span>{orders.length} đơn hàng</span>
            </div>
            {orders.length === 0 ? (
              <p className="account-empty-orders">Bạn chưa có đơn hàng nào.</p>
            ) : (
              <div className="order-history-list">
                {orders.map((order) => (
                  <article key={order.id} className="order-history-row">
                    <div className="order-primary">
                      <span className="order-icon"><PackageSearch size={20} /></span>
                      <div><small>Mã đơn hàng</small><strong>#{order.id.slice(0, 8)}</strong></div>
                    </div>
                    <div className="order-address"><MapPin size={17} /><div><small>Giao đến</small><span>{order.address}</span></div></div>
                    <div className="order-total"><small>Giá trị đơn</small><strong>{order.total.toLocaleString('vi-VN')}đ</strong></div>
                    <div className="order-state">
                      <span className={`order-status ${order.status}`}>{statusLabels[order.status] || order.status}</span>
                      {order.cancelRequested && <small className="customer-cancel-note">Đang chờ xác nhận hủy</small>}
                    </div>
                    <div className="order-action">
                      {['pending', 'processing', 'shipping'].includes(order.status) ? (
                      <button
                        type="button"
                        className={order.status === 'shipping' ? 'request-cancel-btn' : 'cancel-order-btn'}
                        disabled={cancellingOrderId === order.id || order.cancelRequested}
                        onClick={() => onCancelOrder(order)}
                      >
                        {order.cancelRequested ? 'Đã yêu cầu hủy' : cancellingOrderId === order.id ? 'Đang xử lý...' : order.status === 'shipping' ? 'Yêu cầu hủy' : 'Hủy đơn hàng'}
                      </button>
                      ) : <span className="order-action-done">Đã cập nhật</span>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
          <button type="button" onClick={onBack} className="auth-submit account-back-button">Quay lại cửa hàng</button>
        </div>
      </div>
    </main>
  )
}

function CartDrawer({ cartItems, onClose, onDecrease, onIncrease, onRemove, onCheckout }) {
  const total = cartItems.reduce(
    (sum, item) => sum + parsePrice(item.price) * item.quantity,
    0,
  )

  return (
    <div className="cart-overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="cart-drawer" onMouseDown={(event) => event.stopPropagation()}>
        <div className="cart-head">
          <div>
            <span>Giỏ hàng</span>
            <h2>{cartItems.length ? `${cartItems.length} sản phẩm` : 'Chưa có sản phẩm'}</h2>
          </div>
          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingCart size={44} />
            <p>Giỏ hàng của bạn đang trống.</p>
            <button type="button" onClick={onClose}>
              Tiếp tục mua hàng
            </button>
          </div>
        ) : (
          <>
            <div className="cart-list">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div>
                    <h3>{item.name}</h3>
                    <strong>{item.price}</strong>
                    <div className="cart-controls">
                      <button type="button" onClick={() => onDecrease(item.id)}>
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => onIncrease(item)}>
                        +
                      </button>
                      <button
                        className="remove-cart"
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Xóa ${item.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="cart-summary">
              <div>
                <span>Tạm tính</span>
                <strong>{total.toLocaleString('vi-VN')}đ</strong>
              </div>
              <button type="button" onClick={() => onCheckout && onCheckout()}>Thanh toán</button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

function FloatingSupport({ currentUser, onRequireLogin }) {
  const [open, setOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [tickets, setTickets] = useState([])
  const [selectedTicketId, setSelectedTicketId] = useState(null)
  const [view, setView] = useState('conversations')

  const loadTickets = useCallback(async () => {
    if (!currentUser) return
    try {
      const nextTickets = await getTickets()
      setTickets(nextTickets)
      setSelectedTicketId((current) => current && nextTickets.some((ticket) => ticket.id === current) ? current : nextTickets[0]?.id || null)
    } catch { /* Keep chat usable if a background refresh fails. */ }
  }, [currentUser])

  useEffect(() => {
    if (!open || !currentUser) return undefined
    const initialTimer = window.setTimeout(loadTickets, 0)
    const refreshTimer = window.setInterval(loadTickets, 5000)
    return () => { window.clearTimeout(initialTimer); window.clearInterval(refreshTimer) }
  }, [open, currentUser, loadTickets])

  const selectedTicket = tickets.find((ticket) => ticket.id === selectedTicketId)
  const submit = async (event) => {
    event.preventDefault()
    if (!currentUser) { onRequireLogin(); return }
    const form = event.currentTarget
    try { setSending(true); const result = await createTicket({ subject: form.subject.value, message: form.message.value }); form.reset(); await loadTickets(); setSelectedTicketId(result.ticket?.id || null); setView('conversations') } catch (error) { alert(error.message) } finally { setSending(false) }
  }
  const replyToTicket = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const message = form.reply.value.trim()
    if (!selectedTicket || !message) return
    try { setSending(true); await updateTicket(selectedTicket.id, { message }); form.reset(); await loadTickets() } catch (error) { alert(error.message) } finally { setSending(false) }
  }
  const senderLabel = (message) => message.senderRole === 'admin' ? 'Quản trị viên GearMax' : message.senderRole === 'staff' ? 'Nhân viên GearMax' : 'Bạn'
  return (
    <div className="floating-support" aria-label="Liên hệ GearMax">
      {open && <div className="support-contact-panel">
        <header><div><strong>Trung tâm hỗ trợ</strong><span>{currentUser ? 'Theo dõi phản hồi từ GearMax' : 'Đăng nhập để gửi và nhận phản hồi'}</span></div><button type="button" onClick={() => setOpen(false)}>×</button></header>
        {!currentUser ? <form onSubmit={(event) => { event.preventDefault(); onRequireLogin() }}><p className="support-login-note">Đăng nhập để trò chuyện trực tiếp với Admin hoặc nhân viên hỗ trợ.</p><button>Đăng nhập để tiếp tục</button></form> : <>
          <div className="support-tabs">
            <button type="button" className={view === 'conversations' ? 'active' : ''} onClick={() => setView('conversations')}>Hội thoại <span>{tickets.length}</span></button>
            <button type="button" className={view === 'new' ? 'active' : ''} onClick={() => setView('new')}>Tạo yêu cầu</button>
          </div>
          {view === 'new' ? <form onSubmit={submit} className="support-new-ticket"><input name="subject" required placeholder="Bạn cần hỗ trợ vấn đề gì?" /><textarea name="message" required placeholder="Mô tả yêu cầu của bạn..." /><button disabled={sending}>{sending ? 'Đang gửi...' : 'Gửi yêu cầu hỗ trợ'}</button></form> : tickets.length === 0 ? <div className="support-ticket-empty"><PackageSearch size={28} /><strong>Chưa có hội thoại</strong><span>Tạo một yêu cầu để CSKH hỗ trợ bạn.</span><button type="button" onClick={() => setView('new')}>Tạo yêu cầu mới</button></div> : <div className="customer-ticket-workspace">
            <div className="customer-ticket-list">{tickets.map((ticket) => <button type="button" key={ticket.id} className={selectedTicketId === ticket.id ? 'active' : ''} onClick={() => setSelectedTicketId(ticket.id)}><strong>{ticket.subject}</strong><span>{ticket.code} · {ticket.status === 'resolved' ? 'Đã giải quyết' : 'Đang hỗ trợ'}</span></button>)}</div>
            {selectedTicket && <div className="customer-ticket-detail">
              <div className="customer-ticket-subject"><strong>{selectedTicket.subject}</strong><span>{selectedTicket.code}</span></div>
              <div className="customer-ticket-messages">{selectedTicket.messages.map((message, index) => <div key={`${message.createdAt}-${index}`} className={message.senderRole === 'customer' ? 'from-customer' : 'from-gearmax'}><div><strong>{senderLabel(message)}</strong>{message.senderRole !== 'customer' && <span className={`sender-role ${message.senderRole}`}>{message.senderRole === 'admin' ? 'ADMIN' : 'STAFF'}</span>}</div><p>{message.content}</p><small>{new Date(message.createdAt).toLocaleString('vi-VN')}</small></div>)}</div>
              {selectedTicket.status !== 'resolved' ? <form className="customer-ticket-reply" onSubmit={replyToTicket}><textarea name="reply" required placeholder="Nhập tin nhắn phản hồi..." /><button disabled={sending}>{sending ? 'Đang gửi...' : 'Gửi'}</button></form> : <div className="customer-ticket-resolved">Ticket này đã được giải quyết.</div>}
            </div>}
          </div>}
        </>}
      </div>}
      <button className="support-chat-trigger" type="button" onClick={() => setOpen((value) => !value)}><Headphones size={23} /><span>Chat CSKH</span></button>
      <a className="contact-float" href="https://zalo.me/0583863888" target="_blank" rel="noreferrer" aria-label="Liên hệ GearMax qua Zalo số 0583863888">
        <img src="/zalo-contact.svg" alt="" />
        <span>Zalo</span>
      </a>
      <a className="contact-float" href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Liên hệ GearMax qua Facebook">
        <img src="/facebook-contact.svg" alt="" />
        <span>Facebook</span>
      </a>
    </div>
  )
}

function Footer() {
  return (
    <footer className="shop-footer">
      <div className="shop-container footer-content">
        <div className="footer-grid">
          <div className="footer-column"><h3>VỀ GEARMAX</h3><a href="#">Giới thiệu</a><a href="#">Tuyển dụng</a><a href="#">Liên hệ</a></div>
          <div className="footer-column"><h3>CHÍNH SÁCH</h3><a href="#">Chính sách bảo hành</a><a href="#">Chính sách giao hàng</a><a href="#">Chính sách bảo mật</a></div>
          <div className="footer-column"><h3>THÔNG TIN</h3><a href="#">Hệ thống cửa hàng</a><a href="#">Hướng dẫn mua hàng</a><a href="#">Hướng dẫn thanh toán</a><a href="#">Hướng dẫn trả góp</a><a href="#">Tra cứu địa chỉ bảo hành</a><a href="#">Build PC</a></div>
          <div className="footer-column footer-support">
            <h3>TỔNG ĐÀI HỖ TRỢ <span>(8:00 - 21:00)</span></h3>
            <p>Mua hàng: <a href="tel:0583863888">058.3863.888</a></p><p>Bảo hành: <a href="tel:0583863888">058.3863.888</a></p><p>Khiếu nại: <a href="tel:0583863888">058.3863.888</a></p><p>Email: <a href="mailto:cskh@gearmax.vn">cskh@gearmax.vn</a></p>
          </div>
          <div className="footer-column footer-partners">
            <h3>ĐƠN VỊ VẬN CHUYỂN</h3><div className="shipping-logos"><span>GHN</span><span>GHTK</span><span>J&amp;T</span><span>VNPost</span></div>
            <h3>CÁCH THỨC THANH TOÁN</h3><div className="payment-logos"><span>QR</span><span>JCB</span><span>Mastercard</span><span>ZaloPay</span><span>Tiền mặt</span><span>0%</span><span>VISA</span><span>MoMo</span></div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-socials"><strong>KẾT NỐI VỚI CHÚNG TÔI</strong><a href="#" className="social-letter" aria-label="Facebook">f</a><a href="#" className="social-tiktok" aria-label="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 3.2v10.1a4.5 4.5 0 1 1-3.8-4.4v3.2a1.6 1.6 0 1 0 .9 1.4V3.2h2.9Zm0 0c.3 2.2 1.6 3.6 3.8 4.1v3.1a7.8 7.8 0 0 1-3.8-1.5V3.2Z" /></svg></a><a href="#" className="social-youtube" aria-label="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.2 7.6 7.2 4.4-7.2 4.4V7.6Z" /></svg></a><a href="#" className="social-text" aria-label="Zalo">Zalo</a></div>
          <a className="commerce-badge" href="http://online.gov.vn/" target="_blank" rel="noreferrer" aria-label="Đã thông báo Bộ Công Thương"><img src="/bo-cong-thuong.svg" alt="Đã thông báo Bộ Công Thương" /></a>
        </div>
      </div>
    </footer>
  )
}

function App() {
  const [activeCategory, setActiveCategory] = useState(null)
  const [authMode, setAuthMode] = useState(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [voucherCode, setVoucherCode] = useState('')
  const [appliedVoucher, setAppliedVoucher] = useState(null)
  const [voucherMessage, setVoucherMessage] = useState('')
  const [applyingVoucher, setApplyingVoucher] = useState(false)
  const [cartItems, setCartItems] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [products, setProducts] = useState([])
  const [searchValue, setSearchValue] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  // Product & checkout UI state
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isProductDetailPage, setIsProductDetailPage] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [showAccount, setShowAccount] = useState(false)
  const [showWishlist, setShowWishlist] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false)
  const [orders, setOrders] = useState([])
  const [cancellingOrderId, setCancellingOrderId] = useState(null)
  const [latestOrder, setLatestOrder] = useState(null)
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gearmax_wishlist') || '[]')
    } catch {
      return []
    }
  })
  const [productFilter, setProductFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('featured')

  useEffect(() => {
    const syncCheckoutSuccess = () => setShowCheckoutSuccess(window.location.hash === '#success')
    syncCheckoutSuccess()
    window.addEventListener('hashchange', syncCheckoutSuccess)
    return () => window.removeEventListener('hashchange', syncCheckoutSuccess)
  }, [])

  useEffect(() => {
    const nextQuery = searchValue.trim()
    const timer = window.setTimeout(() => {
      setSearchQuery(nextQuery)
      setShowSearchResults(Boolean(nextQuery))

      if (!nextQuery) {
        return
      }

      setShowCheckoutSuccess(false)
      setActiveCategory(null)
      setShowAccount(false)
      setShowWishlist(false)
      setIsProductDetailPage(false)
    }, nextQuery ? 300 : 0)

    return () => window.clearTimeout(timer)
  }, [searchValue])

  useEffect(() => {
    const token = localStorage.getItem('gearmax_token')
    if (!token) {
      return
    }

    let isCurrent = true
    getCurrentUser(token)
      .then((response) => {
        if (isCurrent) {
          setCurrentUser({ ...response.user, token })
        }
      })
      .catch(() => {
        if (isCurrent) {
          localStorage.removeItem('gearmax_token')
          setCurrentUser(null)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [])

  useEffect(() => {
    const requireAuthentication = () => {
      setCurrentUser(null)
      setCartItems([])
      setOrders([])
      setShowAccount(false)
      setIsCartOpen(false)
      setAuthMode('login')
    }

    window.addEventListener('gearmax:authentication-required', requireAuthentication)
    return () => window.removeEventListener('gearmax:authentication-required', requireAuthentication)
  }, [])

  useEffect(() => {
    let isCurrent = true

    const loadProducts = () => {
      getProducts()
        .then((items) => {
          if (isCurrent) setProducts(items)
        })
        .catch(() => {
          if (isCurrent) setProducts([])
        })
    }

    loadProducts()
    window.addEventListener('focus', loadProducts)

    return () => {
      isCurrent = false
      window.removeEventListener('focus', loadProducts)
    }
  }, [])

  useEffect(() => {
    if (!currentUser?.id) {
      return
    }

    getCart()
      .then((response) => {
        setCartItems(response.items || [])
      })
      .catch(() => {
        setCartItems([])
      })

    const loadCustomerOrders = () => {
      getOrders()
        .then((response) => setOrders(response.orders || []))
        .catch(() => setOrders([]))
    }
    loadCustomerOrders()
    const orderTimer = window.setInterval(loadCustomerOrders, 8000)
    return () => window.clearInterval(orderTimer)
  }, [currentUser?.id])

  const handleHome = (event) => {
    event?.preventDefault()
    setActiveCategory(null)
  }

  const handleLogin = (user) => {
    localStorage.setItem('gearmax_current_user', JSON.stringify(user))
    localStorage.setItem('gearmax_token', user.token)
    setCurrentUser(user)
    setAuthMode(null)
  }

  const handleOpenCart = () => {
    if (!currentUser?.id) {
      setAuthMode('login')
      return
    }
    setIsCartOpen(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('gearmax_current_user')
    localStorage.removeItem('gearmax_token')
    setCurrentUser(null)
    setCartItems([])
    setShowAccount(false)
    setShowWishlist(false)
    setShowCheckoutSuccess(false)
    setShowSearchResults(false)
    setIsProductDetailPage(false)
    setSelectedProduct(null)
    setActiveCategory(null)
    window.location.hash = ''
  }

  const saveCart = async (nextCart) => {
    if (!currentUser?.id) {
      setAuthMode('login')
      return false
    }

    try {
      const response = await saveCartApi(nextCart)
      setCartItems(response.items || [])
      return true
    } catch (error) {
      alert(error.message)
      return false
    }
  }

  const handleAddToCart = async (product) => {
    if (isProductOutOfStock(product)) {
      alert('Sản phẩm này hiện đã hết hàng.')
      return
    }
    if (!currentUser?.id) {
      setAuthMode('login')
      return
    }

    const nextCart = cartItems.some((item) => item.id === product.id)
      ? cartItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      : [...cartItems, { ...product, quantity: 1 }]

    if (await saveCart(nextCart)) {
      setIsCartOpen(true)
    }
  }

  const handleAddManyToCart = async (selectedProducts) => {
    const availableProducts = selectedProducts.filter((product) => !isProductOutOfStock(product))
    if (!availableProducts.length) return
    if (!currentUser?.id) {
      setAuthMode('login')
      return
    }

    const nextCart = [...cartItems]
    availableProducts.forEach((product) => {
      const existingIndex = nextCart.findIndex((item) => item.id === product.id)
      if (existingIndex >= 0) {
        nextCart[existingIndex] = { ...nextCart[existingIndex], quantity: nextCart[existingIndex].quantity + 1 }
      } else {
        nextCart.push({ ...product, quantity: 1 })
      }
    })

    if (await saveCart(nextCart)) setIsCartOpen(true)
  }

  const handleDecreaseCart = async (id) => {
    const nextCart = cartItems
      .map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item))
      .filter((item) => item.quantity > 0)
    await saveCart(nextCart)
  }

  const handleRemoveCart = async (id) => {
    await saveCart(cartItems.filter((item) => item.id !== id))
  }

  const handleToggleWishlist = (product) => {
    const nextWishlist = wishlist.some((item) => item.id === product.id)
      ? wishlist.filter((item) => item.id !== product.id)
      : [...wishlist, product]
    setWishlist(nextWishlist)
    localStorage.setItem('gearmax_wishlist', JSON.stringify(nextWishlist))
  }

  const handleSearchChange = (value) => {
    setSearchValue(value)
  }

  const handleCancelOrder = async (order) => {
    const isRequest = order.status === 'shipping'
    if (!window.confirm(isRequest ? 'Gửi yêu cầu hủy đơn hàng này tới GearMax?' : 'Bạn chắc chắn muốn hủy đơn hàng này?')) return
    try {
      setCancellingOrderId(order.id)
      const response = await cancelCustomerOrder(order.id)
      setOrders((current) => current.map((item) => item.id === order.id ? response.order : item))
      alert(response.cancellation === 'requested' ? 'Đã gửi yêu cầu hủy. GearMax sẽ xác nhận sớm.' : 'Đơn hàng đã được hủy thành công.')
    } catch (error) {
      alert(error.message)
    } finally {
      setCancellingOrderId(null)
    }
  }

  const handleSearchSubmit = (value) => {
    const nextValue = value.trim()
    setSearchValue(nextValue)
    setSearchQuery(nextValue)
    setShowSearchResults(Boolean(nextValue))
    setShowCheckoutSuccess(false)
    setActiveCategory(null)
    setShowAccount(false)
    setShowWishlist(false)
    setIsProductDetailPage(false)
  }

  const handleBackToShop = () => {
    setShowCheckoutSuccess(false)
    setShowSearchResults(false)
    setShowWishlist(false)
    setShowAccount(false)
    setIsProductDetailPage(false)
    setSelectedProduct(null)
    setActiveCategory(null)
    setSearchValue('')
    window.location.hash = ''
  }

  const handleTrackOrders = () => {
    if (!currentUser?.id) {
      setAuthMode('login')
      return
    }
    setShowCheckoutSuccess(false)
    setShowSearchResults(false)
    setShowWishlist(false)
    setIsProductDetailPage(false)
    setSelectedProduct(null)
    setActiveCategory(null)
    setShowAccount(true)
    window.location.hash = 'orders'
    window.setTimeout(() => document.getElementById('order-tracking')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0)
  }

  const handleCategorySelect = (slug) => {
    setShowCheckoutSuccess(false)
    setShowSearchResults(false)
    setShowWishlist(false)
    setShowAccount(false)
    setIsProductDetailPage(false)
    setSelectedProduct(null)
    setSearchValue('')
    setActiveCategory(slug)
    window.location.hash = slug
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenCheckout = () => {
    setVoucherCode('')
    setAppliedVoucher(null)
    setVoucherMessage('')
    setIsCheckoutOpen(true)
    setIsCartOpen(false)
  }

  const handleApplyVoucher = async () => {
    const subtotal = cartItems.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0)
    try {
      setApplyingVoucher(true)
      setVoucherMessage('')
      const result = await applyVoucherCode({ code: voucherCode, subtotal })
      setAppliedVoucher(result)
      setVoucherCode(result.voucher.code)
      setVoucherMessage(`Áp dụng thành công, giảm ${result.discount.toLocaleString('vi-VN')}đ`)
    } catch (error) {
      setAppliedVoucher(null)
      setVoucherMessage(error.message)
    } finally {
      setApplyingVoucher(false)
    }
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const membership = getMembership(orders)
  const filteredProducts = useMemo(() => {
    const activeProducts = products.filter((product) => product.status !== 'hidden')
    const list = activeProducts.filter((product) => {
      const matchesSearch = matchesProductSearch(product, searchValue)
      const matchesFilter = productFilter === 'all'
        ? true
        : productFilter === 'featured'
          ? Boolean(product.featured)
          : productFilter === 'sale'
            ? Boolean(product.sale && product.sale !== '0%')
            : Boolean(product.isNew)
      return matchesSearch && matchesFilter
    })

    const sorted = [...list]
    if (sortOrder === 'price-asc') {
      sorted.sort((a, b) => parsePrice(a.price) - parsePrice(b.price))
    } else if (sortOrder === 'price-desc') {
      sorted.sort((a, b) => parsePrice(b.price) - parsePrice(a.price))
    }
    return sorted
  }, [products, searchValue, productFilter, sortOrder])

  if (showCheckoutSuccess) {
    return (
      <>
        <Header
          cartCount={cartCount}
          currentUser={currentUser}
          membership={membership}
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onHome={handleBackToShop}
          onTrackOrders={handleTrackOrders}
          onSelectCategory={handleCategorySelect}
          onOpenAuth={() => {
            if (currentUser) {
              setShowAccount(true)
            } else {
              setAuthMode('login')
            }
          }}
          onOpenCart={handleOpenCart}
          onOpenWishlist={() => setShowWishlist(true)}
          onLogout={handleLogout}
          wishlistCount={wishlist.length}
          onSearchSubmit={handleSearchSubmit}
        />
        <CheckoutSuccessPage
          order={orders.find((order) => order.id === latestOrder?.id) || latestOrder}
          onContinue={handleBackToShop}
          onViewOrders={handleTrackOrders}
        />
        <Footer />
      </>
    )
  }

  if (isProductDetailPage && selectedProduct) {
    return (
      <>
        <Header
          cartCount={cartCount}
          currentUser={currentUser}
          membership={membership}
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onHome={() => { setActiveCategory(null); setIsProductDetailPage(false); setSelectedProduct(null) }}
          onTrackOrders={handleTrackOrders}
          onSelectCategory={handleCategorySelect}
          onOpenAuth={() => {
            if (currentUser) {
              setShowAccount(true)
            } else {
              setAuthMode('login')
            }
          }}
          onOpenCart={handleOpenCart}
          onOpenWishlist={() => setShowWishlist(true)}
          onLogout={handleLogout}
          wishlistCount={wishlist.length}
          onSearchSubmit={handleSearchSubmit}
        />
        <ProductDetailPage
          product={selectedProduct}
          wishlistItems={wishlist}
          onBack={() => { setIsProductDetailPage(false); setSelectedProduct(null) }}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
        />
        <Footer />
      </>
    )
  }

  if (showSearchResults) {
    return (
      <>
        <Header
          cartCount={cartCount}
          currentUser={currentUser}
          membership={membership}
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onHome={() => { setActiveCategory(null); setShowSearchResults(false) }}
          onTrackOrders={handleTrackOrders}
          onSelectCategory={handleCategorySelect}
          onOpenAuth={() => {
            if (currentUser) {
              setShowAccount(true)
            } else {
              setAuthMode('login')
            }
          }}
          onOpenCart={handleOpenCart}
          onOpenWishlist={() => setShowWishlist(true)}
          onLogout={handleLogout}
          wishlistCount={wishlist.length}
          onSearchSubmit={handleSearchSubmit}
        />
        <SearchResultsPage
          searchValue={searchQuery}
          products={products}
          isSearching={searchValue.trim() !== searchQuery}
          onBack={() => setShowSearchResults(false)}
          onSearch={handleSearchSubmit}
          onAddToCart={handleAddToCart}
          onViewProduct={(product) => { setSelectedProduct(product); setIsProductDetailPage(true) }}
          onToggleWishlist={handleToggleWishlist}
          wishlistItems={wishlist}
        />
        <Footer />
      </>
    )
  }

  if (showWishlist) {
    return (
      <>
        <Header
          cartCount={cartCount}
          currentUser={currentUser}
          membership={membership}
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onHome={() => { setActiveCategory(null); setShowWishlist(false) }}
          onTrackOrders={handleTrackOrders}
          onSelectCategory={handleCategorySelect}
          onOpenAuth={() => {
            if (currentUser) {
              setShowAccount(true)
            } else {
              setAuthMode('login')
            }
          }}
          onOpenCart={handleOpenCart}
          onOpenWishlist={() => setShowWishlist(true)}
          onLogout={handleLogout}
          wishlistCount={wishlist.length}
          onSearchSubmit={handleSearchSubmit}
        />
        <WishlistPage
          items={wishlist}
          onBack={() => setShowWishlist(false)}
          onAddToCart={handleAddToCart}
          onAddManyToCart={handleAddManyToCart}
          onRemove={handleToggleWishlist}
          onViewProduct={(product) => { setShowWishlist(false); setSelectedProduct(product); setIsProductDetailPage(true) }}
        />
        <Footer />
        {isCartOpen && (
          <CartDrawer
            cartItems={cartItems}
            onClose={() => setIsCartOpen(false)}
            onDecrease={handleDecreaseCart}
            onIncrease={handleAddToCart}
            onRemove={handleRemoveCart}
            onCheckout={() => { setShowWishlist(false); handleOpenCheckout() }}
          />
        )}
        {authMode && (
          <AuthModal
            mode={authMode}
            onClose={() => setAuthMode(null)}
            onLogin={handleLogin}
            onSwitchMode={setAuthMode}
          />
        )}
      </>
    )
  }

  if (showAccount && currentUser) {
    return (
      <>
        <Header
          cartCount={cartCount}
          currentUser={currentUser}
          membership={membership}
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onHome={() => { setActiveCategory(null); setShowAccount(false) }}
          onTrackOrders={handleTrackOrders}
          onSelectCategory={handleCategorySelect}
          onOpenAuth={() => setAuthMode('login')}
          onOpenCart={handleOpenCart}
          onOpenWishlist={() => setShowWishlist(true)}
          onLogout={handleLogout}
          wishlistCount={wishlist.length}
          onSearchSubmit={handleSearchSubmit}
        />
        <AccountPage
          currentUser={currentUser}
          orders={orders}
          onBack={() => setShowAccount(false)}
          onCancelOrder={handleCancelOrder}
          cancellingOrderId={cancellingOrderId}
        />
        <Footer />
      </>
    )
  }

  if (currentUser?.role === 'admin' || currentUser?.role === 'staff') {
    return (
      <ProtectedRoute currentUser={currentUser}>
        <AdminLayout currentUser={currentUser} onLogout={handleLogout} onProductsChanged={setProducts} />
      </ProtectedRoute>
    )
  }

  return (
    <>
      <Header
        cartCount={cartCount}
        currentUser={currentUser}
        membership={membership}
        searchValue={searchValue}
        onSearchChange={handleSearchChange}
        onHome={handleHome}
        onTrackOrders={handleTrackOrders}
        onSelectCategory={handleCategorySelect}
        onOpenAuth={() => {
          if (currentUser) {
            setShowAccount(true)
          } else {
            setAuthMode('login')
          }
        }}
        onOpenCart={handleOpenCart}
        onOpenWishlist={() => setShowWishlist(true)}
        onLogout={handleLogout}
        wishlistCount={wishlist.length}
        onSearchSubmit={handleSearchSubmit}
      />
      {activeCategory ? (
        <CategoryPage
          slug={activeCategory}
          products={products}
          onAddToCart={handleAddToCart}
          onSelect={setActiveCategory}
          onViewProduct={(product) => { setSelectedProduct(product); setIsProductDetailPage(true) }}
          onToggleWishlist={handleToggleWishlist}
          wishlistItems={wishlist}
        />
      ) : (
        <>
          <MainHome activeSlug={activeCategory} onSelect={setActiveCategory} />
          <TestimonialCarousel />
          <AdCarousel />
          <section className="shop-container lower-banner-grid">
            {tiles.slice(4).map((tile) => (
              <PromoTile tile={tile} key={tile.title} />
            ))}
            <PromoTile tile={tiles[0]} />
          </section>
          <ProductSection
            products={filteredProducts}
            onAddToCart={handleAddToCart}
            onViewProduct={(p) => { setSelectedProduct(p); setIsProductDetailPage(true) }}
            onToggleWishlist={handleToggleWishlist}
            wishlistItems={wishlist}
            productFilter={productFilter}
            onFilterChange={setProductFilter}
            sortOrder={sortOrder}
            onSortChange={setSortOrder}
          />
        </>
      )}
      <Footer />
      <FloatingSupport currentUser={currentUser} onRequireLogin={() => setAuthMode('login')} />
      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onLogin={handleLogin}
          onSwitchMode={setAuthMode}
        />
      )}
      {isCartOpen && (
        <CartDrawer
          cartItems={cartItems}
          onClose={() => setIsCartOpen(false)}
          onDecrease={handleDecreaseCart}
          onIncrease={handleAddToCart}
          onRemove={handleRemoveCart}
          onCheckout={handleOpenCheckout}
        />
      )}

      {/* Checkout modal */}
      {isCheckoutOpen && (
        <div className="auth-overlay" role="dialog" aria-modal="true">
          <div className="auth-card checkout-card">
            <button className="auth-close" type="button" onClick={() => setIsCheckoutOpen(false)}>
              ×
            </button>
            <div className="auth-head">
              <span>Thanh toán</span>
              <h2>Thông tin giao hàng</h2>
              <p>Hoàn tất đơn hàng nhanh chóng với thông tin nhận hàng và phương thức thanh toán.</p>
            </div>
            <form
              className="auth-form checkout-form"
              onSubmit={async (e) => {
                e.preventDefault()
                const form = e.currentTarget
                const payload = {
                  fullname: form.fullname.value.trim(),
                  phone: form.phone.value.trim(),
                  address: form.address.value.trim(),
                  paymentMethod: form.method.value,
                  voucherCode: appliedVoucher?.voucher.code || '',
                }
                try {
                  const response = await placeOrder(payload)
                  await saveCart([])
                  setLatestOrder(response.order)
                  setAppliedVoucher(null)
                  setVoucherCode('')
                  setIsCheckoutOpen(false)
                  if (currentUser) {
                    setOrders((prev) => [response.order, ...prev])
                  }
                  setSelectedProduct(null)
                  setIsProductDetailPage(false)
                  setShowSearchResults(false)
                  setShowAccount(false)
                  setShowWishlist(false)
                  setActiveCategory(null)
                  setShowCheckoutSuccess(true)
                  setSearchValue('')
                  window.location.hash = '#success'
                } catch (error) {
                  alert(error.message)
                }
              }}
            >
              <div className="checkout-fields">
              <label>
                Họ và tên
                <input name="fullname" required placeholder="Nguyễn Văn A" />
              </label>
              <label>
                Số điện thoại
                <input name="phone" required placeholder="0901234567" />
              </label>
              <label>
                Địa chỉ giao hàng
                <input name="address" required placeholder="Số nhà, phường, quận, tỉnh" />
              </label>
              <label>
                Phương thức thanh toán
                <select name="method">
                  <option value="cod">Thanh toán khi nhận hàng (COD)</option>
                  <option value="bank">Chuyển khoản</option>
                  <option value="card">Thẻ tín dụng / ATM</option>
                </select>
              </label>

              </div>

              <div className="checkout-side">
              <div className="checkout-voucher">
                <label htmlFor="checkout-voucher-code">Mã ưu đãi</label>
                <div><input id="checkout-voucher-code" value={voucherCode} onChange={(event) => { setVoucherCode(event.target.value.toUpperCase()); setAppliedVoucher(null); setVoucherMessage('') }} placeholder="Nhập mã voucher" /><button type="button" disabled={applyingVoucher || !voucherCode.trim()} onClick={handleApplyVoucher}>{applyingVoucher ? 'Đang kiểm tra...' : 'Áp dụng'}</button></div>
                {voucherMessage && <p className={appliedVoucher ? 'success' : 'error'}>{voucherMessage}</p>}
              </div>

              <div className="checkout-summary">
                <strong>Tóm tắt đơn hàng</strong>
                <div className="checkout-items">
                  {cartItems.map((item) => (
                    <div key={`${item.name}-${item.quantity}`}>
                      <span>{item.quantity}x {item.name}</span>
                      <span>{(parsePrice(item.price) * item.quantity).toLocaleString('vi-VN')}đ</span>
                    </div>
                  ))}
                </div>
                {appliedVoucher && <div className="checkout-discount-row"><span>Voucher {appliedVoucher.voucher.code}</span><span>−{appliedVoucher.discount.toLocaleString('vi-VN')}đ</span></div>}
                <div className="checkout-total-row">
                  <span>Tổng thanh toán</span>
                  <span>{(appliedVoucher?.total ?? cartItems.reduce((sum, item) => sum + parsePrice(item.price) * item.quantity, 0)).toLocaleString('vi-VN')}đ</span>
                </div>
              </div>

              </div>

              <div className="checkout-actions">
                <button className="auth-submit" type="submit">
                  Thanh toán và đặt hàng
                </button>
                <button type="button" onClick={() => setIsCheckoutOpen(false)}>
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default App
