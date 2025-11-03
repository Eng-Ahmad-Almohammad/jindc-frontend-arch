'use client';
import Image from 'next/image';
import {
  Building2,
  ChartLine,
  Settings,
  Cloud,
  Sprout,
  Network,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
export default function MainTopicsPage() {
  const router = useRouter();
  const mainData = [
    {
      name: 'مواضيع رئيسية',
      icon: (
        <Image src="/mainTopic.png" alt="Main Topic" width={36} height={36} />
      ),
      value: '14',
    },
    {
      name: 'تقاير الاحصاء',
      icon: (
        <ChartLine width={36} height={36} color="#22C55E" strokeWidth={1.5} />
      ),
      value: '2000',
    },
    {
      name: 'اخر تحديث',
      icon: <Settings width={36} height={36} color="#F97316" strokeWidth={2} />,
      value: '2024',
    },
    {
      name: 'محافظة ',
      icon: (
        <Building2 width={36} height={36} color="#F07070" strokeWidth={2} />
      ),
      value: '12',
    },
  ];
  const subData = [
    {
      id: 1,
      name: 'الطقس',
      icon: <Cloud width={40} height={40} color="white" strokeWidth={2} />,
      description: 'بيانات ودراسات حول المناخ والظروف الجوية في المملكة',
      background: 'sky.jpg',
    },
    {
      id: 2,
      name: 'الزراعه',
      icon: <Sprout width={40} height={40} color="white" strokeWidth={2} />,
      description: 'بيانات ودراسات حول الزراعة والمحاصيل الغذائية في المملكة',
      background: 'sky.jpg',
    },
    {
      id: 3,
      name: 'الصناعه',
      icon: <Network width={40} height={40} color="white" strokeWidth={2} />,
      description: 'بيانات ودراسات حول الصناعة والإنتاج في المملكة',
      background: 'sky.jpg',
    },
    {
      id: 4,
      name: ' الدولي الاقتصاد',
      icon: (
        <ShoppingCart width={40} height={40} color="white" strokeWidth={2} />
      ),
      description: 'بيانات ودراسات حول الاقتصاد والمالية في المملكة',
      background: 'sky.jpg',
    },
    {
      id: 5,
      name: 'النقل',
      icon: <Truck width={40} height={40} color="white" strokeWidth={2} />,
      description: 'بيانات ودراسات حول النقل والمواصلات في المملكة',
      background: 'sky.jpg',
    },
  ];
  return (
    <div className="min-h-screen w-[90%] py-15 mx-auto">
      <div className="flex flex-col gap-6 w-full">
        <div className="flex flex-col gap-4 bg-white justify-between w-full p-6 pt-9 md:min-h-[349px] rounded-lg  mx-auto">
          <div className="flex items-center gap-2">
            <Image
              src="/mainTopic2.png"
              alt="Main Topics"
              width={35}
              height={35}
            />
            <span className="text-4xl font-bold text-brand-steel">
              المواضيع الرئيسيه
            </span>
          </div>
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
              {mainData.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col items-center justify-center gap-4 bg-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.05)] p-10 text-center transition-transform duration-200 hover:shadow-lg hover:-translate-y-0.5"
                >
                  {item.icon}
                  <div className="text-sm font-medium text-neutral-dark-neutral ">
                    {item.name}
                  </div>
                  <div className="text-3xl font-semibold text-neutral-dark-black font-english">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-centers gap-4 w-full">
          <div className="pt-10">
            <span className="text-3xl font-bold text-brand-steel ">
              {' '}
              اختر موضوعا لاستكشافه
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-6 w-full">
            {subData.map((item) => (
              <div
                key={item.id}
                className="w-full group sm:w-[calc(50%-0.75rem)] lg:w-[calc(24%-0.75rem)]"
              >
                <div className="flex flex-col bg-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] overflow-hidden transition-transform duration-200  ">
                  <div className="relative h-44 overflow-hidden ">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 ease-out group-hover:scale-150"
                      style={{ backgroundImage: `url(/${item.background})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/10 via-black/10 to-black/10 " />
                    <div className="absolute top-4 right-4  group-hover:top-18 group-hover:right-19 transition-all duration-400 ease-in-out">
                      {item.icon}
                    </div>
                    <div className="absolute right-40 bottom-10  group-hover:bottom-15 group-hover:right-32 transition-all duration-400 ease-in-out">
                      <div className=" text-3xl md:text-4xl font-bold text-white drop-shadow-sm font-arabic">
                        {item.name}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-center text-center px-6 py-8 gap-6">
                    <p className="text-brand-steel/80 leading-7 font-arabic">
                      {item.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => router.push(`/main_Topics/${item.id}`)}
                      className="inline-flex items-center justify-center  gap-2 rounded-lg bg-gradient-to-r from-blue-sky to-blue-600 px-6 py-3 text-white font-semibold shadow-md  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 hover:bg-blue-900"
                    >
                      <span className="text-xl">→</span> استعراض البيانات
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
